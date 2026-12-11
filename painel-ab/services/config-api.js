async function request(options) {
  const response = await fetch('/api/config', options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Não foi possível acessar os experimentos.');
  return data;
}
export function getExperiments(signal) {
  return request({ signal });
}
export function saveExperiment(config) {
  return request({ method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(config) });
}

export async function generatePreview(id, variant) {
  const response = await fetch('/api/previas', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, variant })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Não foi possível gerar a prévia.');
  return data;
}
