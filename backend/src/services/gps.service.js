const EC2_URL = process.env.EC2_API_URL;

async function getGps() {
  const response = await fetch(`${EC2_URL}/api/gps`);
  if (!response.ok) throw new Error(`Erro ao buscar GPS: ${response.status}`);
  return response.json();
}

module.exports = { getGps };
