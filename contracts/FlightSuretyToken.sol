pragma solidity ^0.5.8;

import "../node_modules/openzeppelin-solidity/contracts/token/ERC20/ERC20.sol";
import "../node_modules/openzeppelin-solidity/contracts/token/ERC20/ERC20Detailed.sol";
import "../node_modules/openzeppelin-solidity/contracts/ownership/Ownable.sol";

/**
 * @title FlightSuretyToken
 * ERC20 dùng làm token thưởng trong hệ thống FlightSurety
 */
contract FlightSuretyToken is ERC20, ERC20Detailed, Ownable {
    constructor()
        ERC20Detailed("Flight Surety Token", "FST", 18)
        public
    {
        // không mint sẵn, chỉ mint khi có hành động (mua bảo hiểm, fund airline, ...)
    }

    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }
}
