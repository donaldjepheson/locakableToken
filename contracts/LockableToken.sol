// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract LockableToken is ERC20 {
    mapping(address => uint256) public lockUntil;

    constructor(string memory name, string memory symbol, uint256 initialSupply)
        ERC20(name, symbol)
    {
        _mint(msg.sender, initialSupply);
    }

    function lockTokens(uint256 amount, uint256 unlockTimestamp) external {
        require(balanceOf(msg.sender) >= amount, "Not enough balance");
        require(unlockTimestamp > block.timestamp, "Unlock time must be in the future");
        lockUntil[msg.sender] = unlockTimestamp;
        _transfer(msg.sender, address(this), amount);
    }

    function transfer(address to, uint256 amount) public override returns (bool) {
        require(block.timestamp >= lockUntil[msg.sender], "Tokens are locked");
        return super.transfer(to, amount);
    }

    function transferFrom(address from, address to, uint256 amount) public override returns (bool) {
        require(block.timestamp >= lockUntil[from], "Tokens are locked");
        return super.transferFrom(from, to, amount);
    }
}
