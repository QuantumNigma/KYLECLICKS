const adminConfig = window.COMMENTS_CONFIG;
const adminLogin = document.querySelector('[data-admin-login]');
const adminLoginForm = document.querySelector('[data-admin-login-form]');
const adminLoginStatus = document.querySelector('[data-admin-login-status]');
const loginSignout = document.querySelector('[data-login-signout]');
const adminDashboard = document.querySelector('[data-admin-dashboard]');
const adminEmail = document.querySelector('[data-admin-email]');
const photoForm = document.querySelector('[data-photo-form]');
const photoStatus = document.querySelector('[data-photo-status]');
const uploadStatus = document.querySelector('[data-upload-status]');
const photoList = document.querySelector('[data-photo-list]');
const commentsList = document.querySelector('[data-admin-comments]');
const commentsStatus = document.querySelector('[data-comments-status]');
const activityCommentCount = document.querySelector('[data-activity-comments]');
const activityRating = document.querySelector('[data-activity-rating]');
const activityPhotoCount = document.querySelector('[data-activity-photos]');
const activityFeed = document.querySelector('[data-activity-feed]');

function setAdminStatus(element, message, state = '') {
  element.textContent = message;
  element.classList.toggle('success', state === 'success');
  element.classList.toggle('error', state === 'error');
}

if (!adminConfig?.url || !adminConfig?.anonKey || !window.supabase) {
  setAdminStatus(adminLoginStatus, 'Connect the Supabase project in comments-config.js to enable admin sign in.', 'error');
  adminLoginForm.querySelector('button[type="submit"]').disabled = true;
} else {
  const client = window.supabase.createClient(adminConfig.url, adminConfig.anonKey, {
    auth: {
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storageKey: 'kyleclicks-admin-auth',
      persistSession: false
    }
  });
  const bucket = client.storage.from('portfolio');
  let activeAdmin = null;
  let dashboardComments = [];
  let dashboardPhotos = [];

  function renderActivity() {
    if (activityCommentCount) activityCommentCount.textContent = String(dashboardComments.length);
    if (activityPhotoCount) activityPhotoCount.textContent = String(dashboardPhotos.length);
    const ratedComments = dashboardComments.filter((comment) => comment.rating != null);
    const average = ratedComments.length
      ? ratedComments.reduce((sum, comment) => sum + Number(comment.rating), 0) / ratedComments.length
      : 0;
    if (activityRating) activityRating.textContent = ratedComments.length ? average.toFixed(1) : '—';
    if (!activityFeed) return;
    const activity = [
      ...dashboardComments.map((comment) => ({
        date: comment.created_at,
        label: comment.rating == null
          ? `New comment from ${comment.display_name}`
          : `New ${comment.rating}/5-star comment from ${comment.display_name}`
      })),
      ...dashboardPhotos.map((photo) => ({
        date: photo.created_at,
        label: `Gallery image added: ${photo.category}`
      }))
    ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 8);
    activityFeed.replaceChildren();
    if (!activity.length) {
      const empty = document.createElement('p'); empty.textContent = 'No activity recorded yet.'; activityFeed.append(empty); return;
    }
    activity.forEach((item) => {
      const row = document.createElement('p');
      const label = document.createElement('span'); label.textContent = item.label;
      const date = document.createElement('time'); date.dateTime = item.date; date.textContent = new Date(item.date).toLocaleString();
      row.append(label, date); activityFeed.append(row);
    });
  }

  async function checkAdmin(user) {
    activeAdmin = null;
    if (!user) {
      adminDashboard.hidden = true;
      adminLogin.hidden = false;
      loginSignout.hidden = true;
      return;
    }

    loginSignout.hidden = false;
    setAdminStatus(adminLoginStatus, 'Checking admin access…');
    const { data: isAdmin, error } = await client.rpc('is_site_admin');
    if (error || isAdmin !== true) {
      adminDashboard.hidden = true;
      adminLogin.hidden = false;
      setAdminStatus(
        adminLoginStatus,
        error
          ? 'Admin access could not be verified. Check the is_site_admin() function and its execute permission.'
          : 'This signed-in account is not registered as an administrator.',
        'error'
      );
      return;
    }

    activeAdmin = user;
    adminLogin.hidden = true;
    adminDashboard.hidden = false;
    adminEmail.textContent = user.email ?? 'signed-in account';
    await Promise.all([loadPhotos(), loadComments()]);
  }

  async function loadPhotos() {
    setAdminStatus(photoStatus, 'Loading portfolio images…');
    const { data, error } = await client.from('gallery_photos')
      .select('id, storage_path, category, alt_text, created_at')
      .order('created_at', { ascending: false });
    if (error) {
      setAdminStatus(photoStatus, 'Portfolio images could not be loaded.', 'error');
      return;
    }

    dashboardPhotos = data ?? [];
    renderActivity();

    photoList.replaceChildren();
    data.forEach((photo) => {
      const card = document.createElement('article');
      card.className = 'admin-photo-card';
      const image = document.createElement('img');
      image.src = bucket.getPublicUrl(photo.storage_path).data.publicUrl;
      image.alt = photo.alt_text;
      image.loading = 'lazy';
      const copy = document.createElement('div');
      copy.className = 'admin-photo-copy';
      const category = document.createElement('strong');
      category.textContent = photo.category;
      const removeButton = document.createElement('button');
      removeButton.type = 'button';
      removeButton.className = 'admin-delete';
      removeButton.textContent = 'Delete';
      removeButton.addEventListener('click', () => deletePhoto(photo, removeButton));
      copy.append(category, removeButton);
      card.append(image, copy);
      photoList.append(card);
    });
    setAdminStatus(photoStatus, `${data.length} uploaded ${data.length === 1 ? 'photograph' : 'photographs'}.`);
  }

  async function deletePhoto(photo, button) {
    if (!window.confirm('Remove this photograph from the portfolio? This cannot be undone.')) return;
    button.disabled = true;
    const { error: rowError } = await client.from('gallery_photos').delete().eq('id', photo.id);
    if (rowError) {
      button.disabled = false;
      setAdminStatus(photoStatus, 'The photograph could not be removed from the portfolio.', 'error');
      return;
    }
    const { error: fileError } = await bucket.remove([photo.storage_path]);
    await loadPhotos();
    setAdminStatus(
      photoStatus,
      fileError ? 'Removed from the portfolio, but the stored file could not be deleted.' : 'Photograph removed.',
      fileError ? 'error' : 'success'
    );
  }

  async function loadComments() {
    setAdminStatus(commentsStatus, 'Loading comments…');
    const data = [];
    const batchSize = 500;
    let offset = 0;
    while (true) {
      const { data: batch, error } = await client.from('creator_comments')
        .select('id, display_name, body, rating, created_at, status')
        .order('created_at', { ascending: false })
        .range(offset, offset + batchSize - 1);
      if (error) { setAdminStatus(commentsStatus, 'Comments could not be loaded.', 'error'); return; }
      data.push(...(batch ?? []));
      if (!batch || batch.length < batchSize) break;
      offset += batchSize;
    }

    dashboardComments = data;
    renderActivity();

    commentsList.replaceChildren();
    data.forEach((comment) => {
      const card = document.createElement('article');
      card.className = 'admin-comment-card';
      const content = document.createElement('div');
      const heading = document.createElement('div');
      const author = document.createElement('strong');
      author.textContent = comment.display_name;
      const date = document.createElement('time');
      date.dateTime = comment.created_at;
      date.textContent = new Date(comment.created_at).toLocaleDateString();
      heading.append(author, date);
      const body = document.createElement('p');
      body.textContent = comment.body;
      const rating = document.createElement('p');
      rating.className = 'admin-comment-rating';
      rating.textContent = comment.rating == null
        ? 'Not rated'
        : `${'★'.repeat(comment.rating)}${'☆'.repeat(5 - comment.rating)}  ${comment.rating}/5`;
      content.append(heading, rating, body);
      const editButton = document.createElement('button');
      editButton.type = 'button';
      editButton.className = 'admin-delete admin-edit';
      editButton.textContent = 'Edit';
      editButton.addEventListener('click', () => editComment(comment, body, editButton));
      const removeButton = document.createElement('button');
      removeButton.type = 'button';
      removeButton.className = 'admin-delete';
      removeButton.textContent = 'Delete';
      removeButton.addEventListener('click', () => deleteComment(comment, removeButton));
      card.append(content, editButton, removeButton);
      commentsList.append(card);
    });
    setAdminStatus(commentsStatus, `${data.length} ${data.length === 1 ? 'comment' : 'comments'} shown.`);
  }

  async function editComment(comment, body, button) {
    const editor = document.createElement('textarea');
    editor.maxLength = 1000;
    editor.value = comment.body;
    editor.setAttribute('aria-label', 'Edit comment');
    const save = document.createElement('button');
    save.type = 'button'; save.className = 'admin-delete'; save.textContent = 'Save';
    body.replaceWith(editor); button.replaceWith(save);
    save.addEventListener('click', async () => {
      const value = editor.value.trim();
      if (!value) { setAdminStatus(commentsStatus, 'Comment cannot be empty.', 'error'); return; }
      save.disabled = true;
      const { error } = await client.from('creator_comments').update({ body: value }).eq('id', comment.id);
      if (error) { save.disabled = false; setAdminStatus(commentsStatus, 'Comment could not be updated.', 'error'); return; }
      await loadComments(); setAdminStatus(commentsStatus, 'Comment updated.', 'success');
    });
  }

  async function deleteComment(comment, button) {
    if (!window.confirm(`Delete ${comment.display_name}’s comment? This cannot be undone.`)) return;
    button.disabled = true;
    const { error } = await client.from('creator_comments').delete().eq('id', comment.id);
    if (error) {
      button.disabled = false;
      setAdminStatus(commentsStatus, 'The comment could not be deleted.', 'error');
      return;
    }
    await loadComments();
    setAdminStatus(commentsStatus, 'Comment deleted.', 'success');
  }

  window.addEventListener('pagehide', () => {
    activeAdmin = null;
    client.auth.signOut({ scope: 'local' }).catch(() => {});
  });

  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    activeAdmin = null;
    adminDashboard.hidden = true;
    adminLogin.hidden = false;
    client.auth.signOut({ scope: 'local' }).catch(() => {});
    setAdminStatus(adminLoginStatus, 'Please sign in again to access the admin page.');
  });

  adminLoginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const credentials = new FormData(adminLoginForm);
    const email = String(credentials.get('email') ?? '').trim();
    let password = String(credentials.get('password') ?? '');
    if (!email || !password) return;
    const button = adminLoginForm.querySelector('button[type="submit"]');
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    button.textContent = 'Signing in…';
    setAdminStatus(adminLoginStatus, 'Signing in securely…');
    let error;
    try {
      ({ error } = await client.auth.signInWithPassword({ email, password }));
    } catch (requestError) {
      error = requestError;
    } finally {
      password = '';
      credentials.delete('password');
      adminLoginForm.elements.password.value = '';
      button.disabled = false;
      button.removeAttribute('aria-busy');
      button.innerHTML = 'Sign in <span aria-hidden="true">↗</span>';
    }
    if (error) {
      console.error('Supabase admin password sign-in failed:', error);
      const invalidCredentials = error.message?.toLowerCase().includes('invalid login credentials');
      setAdminStatus(
        adminLoginStatus,
        invalidCredentials ? 'Incorrect email or password.' : 'Sign-in failed. Check your connection and Supabase Auth settings, then try again.',
        'error'
      );
    } else {
      setAdminStatus(adminLoginStatus, 'Signed in. Verifying administrator access…');
    }
  });

  loginSignout.addEventListener('click', async () => {
    await client.auth.signOut();
    setAdminStatus(adminLoginStatus, 'Signed out.');
  });

  document.querySelector('[data-admin-signout]').addEventListener('click', async () => {
    await client.auth.signOut();
  });

  photoForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!activeAdmin) return;
    const values = new FormData(photoForm);
    const file = values.get('image');
    const category = String(values.get('category') ?? '').trim();
    const altText = String(values.get('alt_text') ?? '').trim();
    const mimeToExtension = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
      'image/avif': 'avif',
      'image/gif': 'gif'
    };
    if (!(file instanceof File) || !mimeToExtension[file.type]) {
      setAdminStatus(photoStatus, 'Choose a JPEG, PNG, WebP, AVIF or GIF image.', 'error');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setAdminStatus(photoStatus, 'The image must be 10 MB or smaller.', 'error');
      return;
    }
    if (!category || category.length > 50 || !altText || altText.length > 200) {
      setAdminStatus(photoStatus, 'Add a gallery label and an image description within the length limits.', 'error');
      return;
    }

    const button = document.querySelector('[data-upload-button]');
    button.disabled = true;
    setAdminStatus(uploadStatus, 'Uploading photograph…');
    const storagePath = `gallery/${crypto.randomUUID()}.${mimeToExtension[file.type]}`;
    const { error: uploadError } = await bucket.upload(storagePath, file, {
      cacheControl: '3600',
      contentType: file.type,
      upsert: false
    });
    if (uploadError) {
      button.disabled = false;
      setAdminStatus(uploadStatus, 'Upload failed. Check the storage setup and try again.', 'error');
      return;
    }

    const { error: rowError } = await client.from('gallery_photos').insert({
      storage_path: storagePath,
      category,
      alt_text: altText
    });
    if (rowError) {
      await bucket.remove([storagePath]);
      button.disabled = false;
      setAdminStatus(uploadStatus, 'The image uploaded but could not be added to the gallery. Check the database setup.', 'error');
      return;
    }

    photoForm.reset();
    button.disabled = false;
    await loadPhotos();
    setAdminStatus(uploadStatus, 'Photograph uploaded and added to the website gallery.', 'success');
  });

  document.querySelector('[data-refresh-photos]').addEventListener('click', loadPhotos);
  document.querySelector('[data-refresh-comments]').addEventListener('click', loadComments);
  client.auth.onAuthStateChange((_event, session) => {
    checkAdmin(session?.user ?? null);
  });
  client.auth.getSession().then(({ data: { session } }) => checkAdmin(session?.user ?? null));
}
