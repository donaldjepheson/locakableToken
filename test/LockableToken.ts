import { expect } from "chai";
import { ethers } from "hardhat";
import { LockableToken } from "../typechain-types";

describe("LockableToken", function () {
  let token: LockableToken;
  let owner: any;
  let addr1: any;

  beforeEach(async function () {
    [owner, addr1] = await ethers.getSigners();

    const TokenFactory = await ethers.getContractFactory("LockableToken");
    token = (await TokenFactory.deploy(
      "Lockable Token",
      "LKT",
      ethers.parseUnits("1000", 18)
    )) as LockableToken;

    await token.waitForDeployment();
  });

  it("Should mint tokens to owner", async function () {
    const ownerBalance = await token.balanceOf(owner.address);
    expect(ownerBalance).to.equal(ethers.parseUnits("1000", 18));
  });

  it("Should allow locking tokens", async function () {
    const amount = ethers.parseUnits("100", 18);
    const unlockTime = Math.floor(Date.now() / 1000) + 3600; // 1 hour later

    await token.lockTokens(amount, unlockTime);

    expect(await token.lockUntil(owner.address)).to.equal(unlockTime);
  });

  it("Should fail if locking more than balance", async function () {
    const amount = ethers.parseUnits("2000", 18);
    const unlockTime = Math.floor(Date.now() / 1000) + 3600;

    await expect(token.lockTokens(amount, unlockTime)).to.be.revertedWith(
      "Not enough balance"
    );
  });
});
