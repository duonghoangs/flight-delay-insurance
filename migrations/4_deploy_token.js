const FlightSuretyApp = artifacts.require("FlightSuretyApp");
const FlightSuretyToken = artifacts.require("FlightSuretyToken");

module.exports = async function (deployer, network, accounts) {
  await deployer.deploy(FlightSuretyToken);
  const token = await FlightSuretyToken.deployed();

  const app = await FlightSuretyApp.deployed();

  // 1. Gán token cho App (hàm bạn thêm trong App)
  await app.setTokenContract(token.address, { from: accounts[0] });

  // 2. Chuyển quyền owner token sang cho App
  await token.transferOwnership(app.address, { from: accounts[0] });

  console.log("Token:", token.address);
  console.log("App:", app.address);
};
