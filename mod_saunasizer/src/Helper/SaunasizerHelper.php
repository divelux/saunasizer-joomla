<?php

/**
 * @package     SaunaSizer
 * @subpackage  mod_saunasizer
 *
 * @copyright   (C) 2026 DIVELUX Inc. <https://diveluxsaunahat.com>
 * @license     GNU General Public License version 2 or later; see LICENSE.txt
 */

namespace Divelux\Module\Saunasizer\Site\Helper;

use Joomla\CMS\Language\Text;

// phpcs:disable PSR1.Files.SideEffects
\defined('_JEXEC') or die;
// phpcs:enable PSR1.Files.SideEffects

/**
 * Helper for mod_saunasizer.
 *
 * @since  1.0.0
 */
class SaunasizerHelper
{
    /**
     * Language keys used by the calculator script, without the MOD_SAUNASIZER_JS_ prefix.
     *
     * @var    string[]
     * @since  1.0.0
     */
    private const JS_KEYS = [
        'CHECK_HEAD',
        'CHECK_SUB',
        'ERR_MISSING_LENGTH',
        'ERR_MISSING_WIDTH',
        'ERR_MISSING_HEIGHT',
        'ERR_RANGE_LENGTH',
        'ERR_RANGE_WIDTH',
        'ERR_RANGE_HEIGHT',
        'ERR_RANGE_GLASS',
        'ERR_RANGE_MASONRY',
        'ERR_FACES',
        'KICKER_ELECTRIC',
        'HEADLINE_KW',
        'SUB_ELECTRIC_PLAIN',
        'SUB_ELECTRIC_LOG',
        'SUB_ELECTRIC_COLD',
        'SUB_ELECTRIC_BOTH',
        'KICKER_WOOD',
        'HEADLINE_WOOD',
        'SUB_WOOD',
        'CUFT',
        'M3',
        'SQFT',
        'M2',
        'AREA_FT',
        'AREA_M',
        'AREAHINT_FT',
        'AREAHINT_M',
        'STAT_VOLUME',
        'STAT_SURFACE',
        'STAT_SURFACE_ADDS',
        'STAT_SURFACE_NONE',
        'STAT_LOG',
        'STAT_LOG_YES',
        'STAT_LOG_NO',
        'STAT_LOG_YES_SUB',
        'STAT_LOG_NO_SUB',
        'STAT_CALC',
        'NOTE_SURFACE',
        'NOTE_LOG',
        'NOTE_TALL_FT',
        'NOTE_TALL_M',
        'USE_E1_STRONG',
        'USE_E1',
        'USE_E2_STRONG',
        'USE_E2',
        'USE_E3_STRONG',
        'USE_E3',
        'USE_E4_STRONG',
        'USE_E4',
        'USE_E5_STRONG',
        'USE_E5',
        'USE_W1_STRONG',
        'USE_W1',
        'USE_W2_STRONG',
        'USE_W2',
        'USE_W3_STRONG',
        'USE_W3',
        'RULE_HARVIA',
        'RULE_HUUM',
        'RULE_HUUMNA',
        'PER_FT',
        'PER_M',
        'RULE_LOG_SUFFIX',
        'RULE_ASK',
        'RULE_KW',
        'RULESNOTE_LOG',
        'RULESNOTE_COLD',
        'RULESNOTE_NONE',
        'LIVE_CHECK',
        'LIVE_ELECTRIC',
        'LIVE_WOOD',
    ];

    /**
     * Returns the translated strings the calculator script needs.
     *
     * @return  array<string, string>
     *
     * @since   1.0.0
     */
    public function getStrings(): array
    {
        $strings = [];

        foreach (self::JS_KEYS as $key) {
            $strings[strtolower($key)] = Text::_('MOD_SAUNASIZER_JS_' . $key);
        }

        return $strings;
    }

    /**
     * Returns a whitelisted value from a list of allowed values.
     *
     * @param   mixed     $value    The value from the module parameters.
     * @param   string[]  $allowed  Allowed values; the first one is the default.
     *
     * @return  string
     *
     * @since   1.0.0
     */
    public function pick($value, array $allowed): string
    {
        return \in_array((string) $value, $allowed, true) ? (string) $value : $allowed[0];
    }
}
