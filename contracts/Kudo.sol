// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @title Kudo
/// @notice Permanent creator profiles and direct, fee-free USDC tips.
contract Kudo is ReentrancyGuard {
    using SafeERC20 for IERC20;

    struct ProfileView {
        string handle;
        string name;
        string bio;
        address owner;
        uint8 theme;
        uint64 createdAt;
        uint256 received;
        uint256 tipCount;
    }

    error InvalidHandle();
    error HandleTaken();
    error AlreadyHasHandle();
    error NoHandle();
    error TooLong();
    error InvalidTheme();
    error TipTooSmall();
    error SelfTip();
    error UnknownHandle();
    error ZeroAddress();

    event Claimed(bytes32 indexed key, address indexed owner, string handle);
    event Updated(bytes32 indexed key, address indexed owner);
    event Tipped(
        bytes32 indexed key,
        address indexed from,
        address indexed to,
        string handle,
        uint256 amount,
        string message
    );

    /// @notice Minimum tip in six-decimal USDC units (0.01 USDC).
    uint256 public constant MIN_TIP = 10_000;
    /// @notice Constructor-selected USDC token; never changed.
    IERC20 public immutable usdc;
    /// @notice Sum of all successful tips in USDC base units.
    uint256 public totalVolume;
    /// @notice Number of successful tips.
    uint256 public totalTips;
    /// @notice Total USDC base units sent by each tipper.
    mapping(address => uint256) public sent;

    mapping(bytes32 => ProfileView) private _profiles;
    // One-based indices into keys; zero means the address has no profile.
    mapping(address => uint256) private _ownerIndex;
    bytes32[] private keys;
    bytes32[] private _leaders;

    /// @notice Sets the six-decimal USDC token used for direct transfers.
    /// @param usdc_ USDC ERC-20 address on the target chain.
    constructor(address usdc_) {
        if (usdc_ == address(0)) revert ZeroAddress();
        usdc = IERC20(usdc_);
    }

    /// @notice Claims one permanent, unique lowercase handle for the caller.
    /// @param handle A 3–20 byte handle containing only a-z, 0-9 or underscore.
    /// @param name Display name, at most 32 bytes.
    /// @param bio Profile biography, at most 160 bytes.
    /// @param theme Theme index, from zero through seven.
    function claim(string calldata handle, string calldata name, string calldata bio, uint8 theme) external {
        if (!_validHandle(handle)) revert InvalidHandle();
        if (_ownerIndex[msg.sender] != 0) revert AlreadyHasHandle();
        bytes32 key = keccak256(bytes(handle));
        if (_profiles[key].owner != address(0)) revert HandleTaken();
        _validateProfile(name, bio, theme);

        _profiles[key] = ProfileView({
            handle: handle,
            name: name,
            bio: bio,
            owner: msg.sender,
            theme: theme,
            createdAt: uint64(block.timestamp),
            received: 0,
            tipCount: 0
        });
        keys.push(key);
        _ownerIndex[msg.sender] = keys.length;
        emit Claimed(key, msg.sender, handle);
    }

    /// @notice Updates the caller's profile without changing its handle or owner.
    /// @param name Display name, at most 32 bytes.
    /// @param bio Profile biography, at most 160 bytes.
    /// @param theme Theme index, from zero through seven.
    function updateProfile(string calldata name, string calldata bio, uint8 theme) external {
        uint256 index = _ownerIndex[msg.sender];
        if (index == 0) revert NoHandle();
        _validateProfile(name, bio, theme);
        bytes32 key = keys[index - 1];
        ProfileView storage profile = _profiles[key];
        profile.name = name;
        profile.bio = bio;
        profile.theme = theme;
        emit Updated(key, msg.sender);
    }

    /// @notice Tips a creator directly using the caller's USDC allowance.
    /// @dev State and event changes precede the transfer and revert if it fails.
    /// @param handle Recipient's exact lowercase handle.
    /// @param amount USDC base units; must be at least MIN_TIP.
    /// @param message Public tip message, at most 140 bytes.
    function tip(string calldata handle, uint256 amount, string calldata message) external nonReentrant {
        if (!_validHandle(handle)) revert InvalidHandle();
        bytes32 key = keccak256(bytes(handle));
        ProfileView storage profile = _profiles[key];
        address creator = profile.owner;
        if (creator == address(0)) revert UnknownHandle();
        if (creator == msg.sender) revert SelfTip();
        if (amount < MIN_TIP) revert TipTooSmall();
        if (bytes(message).length > 140) revert TooLong();

        profile.received += amount;
        profile.tipCount += 1;
        sent[msg.sender] += amount;
        totalVolume += amount;
        totalTips += 1;
        _updateLeaderboard(key);
        emit Tipped(key, msg.sender, creator, handle, amount, message);
        usdc.safeTransferFrom(msg.sender, creator, amount);
    }

    /// @notice Returns true only for a valid, unclaimed handle.
    function isAvailable(string calldata handle) external view returns (bool) {
        return _validHandle(handle) && _profiles[keccak256(bytes(handle))].owner == address(0);
    }

    /// @notice Returns a profile, or an empty profile for an unknown handle.
    function profileByHandle(string calldata handle) external view returns (ProfileView memory) {
        return _profiles[keccak256(bytes(handle))];
    }

    /// @notice Returns the owner's profile, or an empty profile if none exists.
    function profileByOwner(address owner) external view returns (ProfileView memory profile) {
        uint256 index = _ownerIndex[owner];
        if (index != 0) profile = _profiles[keys[index - 1]];
    }

    /// @notice Returns up to ten tipped profiles, ordered by received descending.
    /// @dev Equal totals do not displace existing entries.
    function top() external view returns (ProfileView[] memory profiles) {
        uint256 length = _leaders.length;
        profiles = new ProfileView[](length);
        for (uint256 i; i < length; ++i) {
            profiles[i] = _profiles[_leaders[i]];
        }
    }

    /// @notice Returns the newest profiles first, capped at 30 and handleCount.
    /// @param n Maximum number of profiles to return.
    function latest(uint256 n) external view returns (ProfileView[] memory profiles) {
        uint256 count = keys.length;
        if (n > 30) n = 30;
        if (n > count) n = count;
        profiles = new ProfileView[](n);
        for (uint256 i; i < n; ++i) {
            profiles[i] = _profiles[keys[count - 1 - i]];
        }
    }

    /// @notice Returns the number of permanently claimed handles.
    function handleCount() external view returns (uint256) {
        return keys.length;
    }

    function _validateProfile(string calldata name, string calldata bio, uint8 theme) private pure {
        if (bytes(name).length > 32 || bytes(bio).length > 160) revert TooLong();
        if (theme >= 8) revert InvalidTheme();
    }

    function _validHandle(string calldata handle) private pure returns (bool) {
        bytes calldata value = bytes(handle);
        uint256 length = value.length;
        if (length < 3 || length > 20) return false;
        for (uint256 i; i < length; ++i) {
            bytes1 character = value[i];
            if (
                !(character >= 0x61 && character <= 0x7a)
                    && !(character >= 0x30 && character <= 0x39)
                    && character != 0x5f
            ) return false;
        }
        return true;
    }

    function _updateLeaderboard(bytes32 key) private {
        uint256 length = _leaders.length;
        uint256 index;
        // Both the membership scan and bubble-up are bounded by ten entries.
        while (index < length && _leaders[index] != key) {
            ++index;
        }
        if (index == length) {
            if (length < 10) {
                _leaders.push(key);
            } else {
                index = length - 1;
                if (_profiles[key].received <= _profiles[_leaders[index]].received) return;
                _leaders[index] = key;
            }
        }
        uint256 received = _profiles[key].received;
        while (index > 0) {
            bytes32 previous = _leaders[index - 1];
            if (received <= _profiles[previous].received) break;
            _leaders[index] = previous;
            --index;
        }
        _leaders[index] = key;
    }
}
