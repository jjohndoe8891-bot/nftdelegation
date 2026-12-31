// SPDX-License-Identifier: MIT
pragma solidity 0.8.19;

import {EthereumTest} from "./Ethereum.t.sol";
import {DelegationManagementContract as Registry} from "../smart_contracts/DelegationManagement.sol";

interface Vm {
    function chainId(uint256 id) external;
    function etch(address target, bytes calldata code) external;
    function store(address target, bytes32 slot, bytes32 value) external;
}

// No fork: made-up code and storage placed at the deployment address.
contract LocalSampleTest is EthereumTest {
    Vm internal constant vm = Vm(address(uint160(uint256(keccak256("hevm cheat code")))));

    function setUp() public {
        vm.chainId(1);
        vm.etch(DEPLOYMENT, type(Registry).runtimeCode);
        vm.store(DEPLOYMENT, bytes32(0), bytes32(uint256(999))); // useCaseCounter
        assert(!Registry(DEPLOYMENT).globalLock(address(this))); // a fresh registry says false
        vm.store(DEPLOYMENT, keccak256(abi.encode(address(this), uint256(4))), bytes32(uint256(1))); // globalLock
        assert(Registry(DEPLOYMENT).globalLock(address(this)));
    }
}
