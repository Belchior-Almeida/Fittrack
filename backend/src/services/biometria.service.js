const EC2_URL = process.env.EC2_API_URL;

async function getBiometria() {
  const response = await fetch(`${EC2_URL}/api/biometria`);
  if (!response.ok) throw new Error(`Erro ao buscar biometria: ${response.status}`);
  return response.json();
}

module.exports = { getBiometria };
