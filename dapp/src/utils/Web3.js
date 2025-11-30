// dapp/src/utils/Web3.js
import Web3 from 'web3';

const getWeb3 = async () => {
  // Ưu tiên dùng Ganache local
  const url =
    process.env.REACT_APP_LOCAL_WEB3_PROVIDER || 'http://127.0.0.1:8545';

  const provider = url.startsWith('ws')
    ? new Web3.providers.WebsocketProvider(url)
    : new Web3.providers.HttpProvider(url);

  const web3 = new Web3(provider);

  const networkId = await web3.eth.net.getId();
  console.log('Connected to network id:', networkId);

  return web3;
};

export default getWeb3;