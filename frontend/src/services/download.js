import api from './api';
export async function downloadPrivate(url, filename) {
  // Never send the bearer token to an arbitrary stored URL.
  if (typeof url !== 'string' || !url.startsWith('/api/')) throw new Error('Invalid file route');
  const { data } = await api.get(url.slice(4), { responseType: 'blob' });
  const objectUrl = URL.createObjectURL(data);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename || 'download';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}
