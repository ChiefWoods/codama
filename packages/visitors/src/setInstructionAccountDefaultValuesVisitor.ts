import {
    camelCase,
    identityValueNode,
    InstructionAccountNode,
    InstructionInputValueNode,
    InstructionNode,
    instructionNode,
    payerValueNode,
    programIdValueNode,
    publicKeyValueNode,
} from '@codama/nodes';
import {
    extendVisitor,
    LinkableDictionary,
    NodeStack,
    nonNullableIdentityVisitor,
    pipe,
    recordLinkablesOnFirstVisitVisitor,
    recordNodeStackVisitor,
    visit,
} from '@codama/visitors-core';

import { fillDefaultPdaSeedValuesVisitor } from './fillDefaultPdaSeedValuesVisitor';

export type InstructionAccountDefaultRule = {
    /** The name of the instruction account or a pattern to match on it. */
    account: RegExp | string;
    /** The default value to assign to it. */
    defaultValue: InstructionInputValueNode;
    /** @defaultValue `false`. */
    ignoreIfOptional?: boolean;
    /** @defaultValue Defaults to searching accounts on all instructions. */
    instruction?: string;
};

export const getCommonInstructionAccountDefaultRules = (): InstructionAccountDefaultRule[] => [
    {
        account: /^(payer|feePayer)$/,
        defaultValue: payerValueNode(),
        ignoreIfOptional: true,
    },
    {
        account: /^(authority)$/,
        defaultValue: identityValueNode(),
        ignoreIfOptional: true,
    },
    {
        account: /^(programId)$/,
        defaultValue: programIdValueNode(),
        ignoreIfOptional: true,
    },
    {
        account: /^(systemProgram|splSystemProgram)$/,
        defaultValue: publicKeyValueNode('11111111111111111111111111111111', 'splSystem'),
        ignoreIfOptional: true,
    },
    {
        account: /^(voteProgram|solanaVoteProgram)$/,
        defaultValue: publicKeyValueNode('Vote111111111111111111111111111111111111111', 'vote'),
        ignoreIfOptional: true,
    },
    {
        account: /^(stakeProgram|solanaStakeProgram)$/,
        defaultValue: publicKeyValueNode('Stake11111111111111111111111111111111111111', 'stake'),
        ignoreIfOptional: true,
    },
    {
        account: /^(configProgram|solanaConfigProgram)$/,
        defaultValue: publicKeyValueNode('Config1111111111111111111111111111111111111', 'config'),
        ignoreIfOptional: true,
    },
    {
        account: /^(computeBudgetProgram|solanaComputeBudgetProgram)$/,
        defaultValue: publicKeyValueNode('ComputeBudget111111111111111111111111111111', 'computeBudget'),
        ignoreIfOptional: true,
    },
    {
        account: /^(addressLookupTableProgram|solanaAddressLookupTableProgram)$/,
        defaultValue: publicKeyValueNode('AddressLookupTab1e1111111111111111111111111', 'addressLookupTable'),
        ignoreIfOptional: true,
    },
    {
        account: /^(zkElGamalProofProgram|solanaZkElGamalProofProgram)$/,
        defaultValue: publicKeyValueNode('ZkE1Gama1Proof11111111111111111111111111111', 'zkElGamalProof'),
        ignoreIfOptional: true,
    },
    {
        account: /^(ed25519Program|ed25519SigVerifyProgram)$/,
        defaultValue: publicKeyValueNode('Ed25519SigVerify111111111111111111111111111', 'ed25519'),
        ignoreIfOptional: true,
    },
    {
        account: /^(secp256k1Program|keccakSecp256k1Program)$/,
        defaultValue: publicKeyValueNode('KeccakSecp256k11111111111111111111111111111', 'secp256k1'),
        ignoreIfOptional: true,
    },
    {
        account: /^(secp256r1Program|secp256r1SigVerifyProgram)$/,
        defaultValue: publicKeyValueNode('Secp256r1SigVerify1111111111111111111111111', 'secp256r1'),
        ignoreIfOptional: true,
    },
    {
        account: /^(tokenProgram|splTokenProgram)$/,
        defaultValue: publicKeyValueNode('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA', 'splToken'),
        ignoreIfOptional: true,
    },
    {
        account: /^(ataProgram|splAtaProgram)$/,
        defaultValue: publicKeyValueNode('ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL', 'splAssociatedToken'),
        ignoreIfOptional: true,
    },
    {
        account: /^(tokenMetadataProgram|mplTokenMetadataProgram)$/,
        defaultValue: publicKeyValueNode('metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s', 'mplTokenMetadata'),
        ignoreIfOptional: true,
    },
    {
        account: /^(tokenAuth|mplTokenAuth|authorization|mplAuthorization|auth|mplAuth)RulesProgram$/,
        defaultValue: publicKeyValueNode('auth9SigNpDKz4sJJ1DfCTuZrZNSAgh9sFD3rboVmgg', 'mplTokenAuthRules'),
        ignoreIfOptional: true,
    },
    {
        account: /^(candyMachineProgram|mplCandyMachineProgram)$/,
        defaultValue: publicKeyValueNode('CndyV3LdqHUfDLmE5naZjVN8rBZz4tqhdefbAnjHG3JR', 'mplCandyMachine'),
        ignoreIfOptional: true,
    },
    {
        account: /^(candyGuardProgram|mplCandyGuardProgram)$/,
        defaultValue: publicKeyValueNode('Guard1JwRhJkVH6XZhzoYxeBVQe872VH6QggF4BWmS9g', 'mplCandyGuard'),
        ignoreIfOptional: true,
    },
    {
        account: /^(clockSysvar|sysvarClock)$/,
        defaultValue: publicKeyValueNode('SysvarC1ock11111111111111111111111111111111', 'sysvarClock'),
        ignoreIfOptional: true,
    },
    {
        account: /^(epochScheduleSysvar|sysvarEpochSchedule)$/,
        defaultValue: publicKeyValueNode('SysvarEpochSchedu1e111111111111111111111111', 'sysvarEpochSchedule'),
        ignoreIfOptional: true,
    },
    {
        account: /^(instructions?Sysvar|sysvarInstructions?)(Account)?$/,
        defaultValue: publicKeyValueNode('Sysvar1nstructions1111111111111111111111111', 'sysvarInstructions'),
        ignoreIfOptional: true,
    },
    {
        account: /^(recentBlockhashesSysvar|sysvarRecentBlockhashes)$/,
        defaultValue: publicKeyValueNode('SysvarRecentB1ockHashes11111111111111111111', 'sysvarRecentBlockhashes'),
        ignoreIfOptional: true,
    },
    {
        account: /^(rent|rentSysvar|sysvarRent)$/,
        defaultValue: publicKeyValueNode('SysvarRent111111111111111111111111111111111', 'sysvarRent'),
        ignoreIfOptional: true,
    },
    {
        account: /^(rewardsSysvar|sysvarRewards)$/,
        defaultValue: publicKeyValueNode('SysvarRewards111111111111111111111111111111', 'sysvarRewards'),
        ignoreIfOptional: true,
    },
    {
        account: /^(slotHashesSysvar|sysvarSlotHashes)$/,
        defaultValue: publicKeyValueNode('SysvarS1otHashes111111111111111111111111111', 'sysvarSlotHashes'),
        ignoreIfOptional: true,
    },
    {
        account: /^(slotHistorySysvar|sysvarSlotHistory)$/,
        defaultValue: publicKeyValueNode('SysvarS1otHistory11111111111111111111111111', 'sysvarSlotHistory'),
        ignoreIfOptional: true,
    },
    {
        account: /^(stakeHistorySysvar|sysvarStakeHistory)$/,
        defaultValue: publicKeyValueNode('SysvarStakeHistory1111111111111111111111111', 'sysvarStakeHistory'),
        ignoreIfOptional: true,
    },
    {
        account: /^(mplCoreProgram)$/,
        defaultValue: publicKeyValueNode('CoREENxT6tW1HoK8ypY1SxRMZTcVPm7R94rH4PZNhX7d', 'mplCore'),
        ignoreIfOptional: true,
    },
];

export function setInstructionAccountDefaultValuesVisitor(rules: InstructionAccountDefaultRule[]) {
    const linkables = new LinkableDictionary();
    const stack = new NodeStack();

    // Place the rules with instructions first.
    const sortedRules = rules.sort((a, b) => {
        const ia = 'instruction' in a;
        const ib = 'instruction' in b;
        if ((ia && ib) || (!a && !ib)) return 0;
        return ia ? -1 : 1;
    });

    function matchRule(
        instruction: InstructionNode,
        account: InstructionAccountNode,
    ): InstructionAccountDefaultRule | undefined {
        return sortedRules.find(rule => {
            if ('instruction' in rule && rule.instruction && camelCase(rule.instruction) !== instruction.name) {
                return false;
            }
            return typeof rule.account === 'string'
                ? camelCase(rule.account) === account.name
                : rule.account.test(account.name);
        });
    }

    return pipe(
        nonNullableIdentityVisitor({ keys: ['rootNode', 'programNode', 'instructionNode'] }),
        v =>
            extendVisitor(v, {
                visitInstruction(node) {
                    const instructionPath = stack.getPath('instructionNode');
                    const instructionAccounts = (node.accounts ?? []).map((account): InstructionAccountNode => {
                        const rule = matchRule(node, account);
                        if (!rule) return account;

                        if ((rule.ignoreIfOptional ?? false) && (account.isOptional || !!account.defaultValue)) {
                            return account;
                        }

                        try {
                            return {
                                ...account,
                                defaultValue: visit(
                                    rule.defaultValue,
                                    fillDefaultPdaSeedValuesVisitor(instructionPath, linkables, true),
                                ),
                            };
                        } catch {
                            return account;
                        }
                    });

                    return instructionNode({
                        ...node,
                        accounts: instructionAccounts,
                    });
                },
            }),
        v => recordNodeStackVisitor(v, stack),
        v => recordLinkablesOnFirstVisitVisitor(v, linkables),
    );
}
