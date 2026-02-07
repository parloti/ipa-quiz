import type { ParserPreset, UserConfig } from "@commitlint/types";

import _default from "@commitlint/config-conventional";
import createPreset from "conventional-changelog-conventionalcommits";

const conventionalEnums = _default.prompt.questions.type.enum;
type ParserPresetWithConventional = ParserPreset & {
  conventionalChangelog?: { parserOpts: ParserPreset["parserOpts"] };
  recommendedBumpOpts?: { parserOpts: ParserPreset["parserOpts"] };
};

/**
 * Build a parser preset with emoji-aware commit headers.
 * @returns Emoji-aware parser preset configuration.
 * @example
 * ```typescript
 * const preset = await createEmojiParser();
 * const config = { parserPreset: preset };
 * ```
 */
const createEmojiParser = async (): Promise<ParserPresetWithConventional> => {
  const emojiRegexPart = Object.values(conventionalEnums)
    .map((value) => value.emoji.trim())
    .join("|");

  const parserOptions = {
    breakingHeaderPattern: new RegExp(
      String.raw`^(?:${emojiRegexPart})\s+(\w*)(?:\((.*)\))?!:\s+(.*)$`,
      "u",
    ),
    headerPattern: new RegExp(
      String.raw`^(?:${emojiRegexPart})\s+(\w*)(?:\((.*)\))?!?:\s+(.*)$`,
      "u",
    ),
  };

  const baseParserPreset = (await createPreset()) as ParserPreset;
  return {
    ...baseParserPreset,
    conventionalChangelog: { parserOpts: parserOptions },
    parserOpts: parserOptions,
    recommendedBumpOpts: { parserOpts: parserOptions },
  };
};

const emojiParser = await createEmojiParser();
export default {
  extends: ["@commitlint/config-conventional"],
  parserPreset: emojiParser,
  prompt: {
    questions: {
      type: {
        emojiInHeader: true,
        enum: {
          build: { emoji: `${conventionalEnums.build.emoji} ` },
          chore: { emoji: `${conventionalEnums.chore.emoji} ` },
          ci: { emoji: `${conventionalEnums.ci.emoji} ` },
          revert: { emoji: `${conventionalEnums.revert.emoji} ` },
        },
      },
    },
  },
} satisfies UserConfig;
