const API_URL = import.meta.env.VITE_API_URL;

export async function adminRequest(
  path,
  method = 'GET',
  body,
  signal
) {

  const token = sessionStorage.getItem(
    'neuralhire_token'
  );

  const response = await fetch(
    `${API_URL}/admin${path}`,
    {
      method,

      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },

      body: body === undefined
        ? undefined
        : JSON.stringify(body),

      signal
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || 'Admin request failed'
    );
  }

  return data;

}