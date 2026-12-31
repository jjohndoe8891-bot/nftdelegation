// SPDX-License-Identifier: MIT
pragma solidity 0.8.19;

import {RegistryTest} from "./RegistryTest.sol";

contract DirectionTest is RegistryTest {
    function testDirection() public {
        grant(VAULT, COLLECTION, HOT, 2);
        (address[] memory forHot,,,) = registry.retrieveDelegatorsTokensIDsandExpiredDates(HOT, COLLECTION, 2);
        (address[] memory forVault,,,) = registry.retrieveDelegatorsTokensIDsandExpiredDates(VAULT, COLLECTION, 2);
        assert(forHot.length == 1 && forHot[0] == VAULT);
        assert(forVault.length == 0);
    }
}
