function getActivityEntries() {
  const savedEntries = localStorage.getItem('activityLogs');
  if (!savedEntries) return [];
  const entries = JSON.parse(savedEntries);
  if (!Array.isArray(entries)) {
    throw new TypeError('Stored activity logs must be an array.');
  }
  return entries;
}

function logActivity(message) {
  const entries = getActivityEntries();
  entries.unshift({
    message: String(message),
    createdAt: new Date().toISOString()
  });
  localStorage.setItem('activityLogs', JSON.stringify(entries.slice(0, 100)));
}

function showActivities(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const entries = getActivityEntries();
  container.replaceChildren();

  if (entries.length === 0) {
    const emptyMessage = document.createElement('p');
    emptyMessage.className = 'empty-message';
    emptyMessage.textContent = 'No recent activity.';
    container.appendChild(emptyMessage);
    return;
  }

  entries.forEach(function (entry) {
    const item = document.createElement('div');
    item.className = 'activity-item';
    const message = document.createElement('p');
    message.className = 'activity-message';
    message.textContent = typeof entry === 'string' ? entry : entry.message;
    const time = document.createElement('span');
    time.className = 'activity-time';
    const date = entry && entry.createdAt ? new Date(entry.createdAt) : null;
    time.textContent = date && !Number.isNaN(date.getTime()) ? date.toLocaleString() : '';
    item.appendChild(message);
    item.appendChild(time);
    container.appendChild(item);
  });
}
