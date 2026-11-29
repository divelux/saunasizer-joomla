<?php

/**
 * @package     SaunaSizer
 * @subpackage  mod_saunasizer
 *
 * @copyright   (C) 2026 DIVELUX Inc. <https://diveluxsaunahat.com>
 * @license     GNU General Public License version 2 or later; see LICENSE.txt
 */

\defined('_JEXEC') or die;

use Joomla\CMS\Language\Text;

/**
 * Layout variables
 *
 * @var  \Joomla\CMS\Application\SiteApplication  $app
 * @var  \stdClass                                $module
 * @var  \Joomla\Registry\Registry                $params
 * @var  array                                    $strings
 * @var  string                                   $unit
 * @var  string                                   $heater
 * @var  bool                                     $showRules
 * @var  bool                                     $showMethod
 * @var  bool                                     $loadCss
 * @var  bool                                     $credit
 */

$wa = $app->getDocument()->getWebAssetManager();
$wa->getRegistry()->addExtensionRegistryFile('mod_saunasizer');
$wa->useScript('mod_saunasizer.calculator');

if ($loadCss) {
    $wa->useStyle('mod_saunasizer.calculator');
}

$id   = 'saunasizer-' . (int) $module->id;
$sfx  = htmlspecialchars((string) $params->get('moduleclass_sfx', ''), ENT_QUOTES, 'UTF-8');
$json = htmlspecialchars(json_encode($strings, JSON_UNESCAPED_UNICODE), ENT_QUOTES, 'UTF-8');
$t    = static function (string $key): string {
    return htmlspecialchars(Text::_('MOD_SAUNASIZER_' . $key), ENT_QUOTES, 'UTF-8');
};
$ft   = $unit === 'ft';
?>
<div class="saunasizer<?php echo $sfx ? ' ' . $sfx : ''; ?>" id="<?php echo $id; ?>"
    data-unit="<?php echo $unit; ?>" data-heater="<?php echo $heater; ?>" data-strings="<?php echo $json; ?>">
    <div class="ssz-wrap">
    <form class="ssz-form" aria-label="<?php echo $t('FORM_LABEL'); ?>" novalidate>
        <fieldset class="ssz-field">
            <legend class="ssz-label"><?php echo $t('UNITS'); ?></legend>
            <div class="ssz-segs">
                <label class="ssz-seg"><input type="radio" name="<?php echo $id; ?>-unit" value="ft"<?php echo $ft ? ' checked' : ''; ?>><span><?php echo $t('UNIT_FT'); ?></span></label>
                <label class="ssz-seg"><input type="radio" name="<?php echo $id; ?>-unit" value="m"<?php echo $ft ? '' : ' checked'; ?>><span><?php echo $t('UNIT_M'); ?></span></label>
            </div>
        </fieldset>

        <fieldset class="ssz-field" data-g="ft"<?php echo $ft ? '' : ' hidden'; ?>>
            <legend class="ssz-label"><?php echo $t('ROOM'); ?></legend>
            <div class="ssz-dims">
                <?php foreach (['l' => 'LENGTH', 'w' => 'WIDTH', 'h' => 'HEIGHT'] as $k => $label) : ?>
                <div class="ssz-dim">
                    <span class="ssz-dimname" id="<?php echo $id . '-' . $k; ?>"><?php echo $t($label); ?></span>
                    <div class="ssz-pair">
                        <span class="ssz-inp"><input type="number" inputmode="numeric" min="0" step="1" data-i="<?php echo $k; ?>-ft" aria-labelledby="<?php echo $id . '-' . $k . ' ' . $id . '-' . $k; ?>-ftu" aria-describedby="<?php echo $id . '-e-' . strtolower($label); ?>"><i id="<?php echo $id . '-' . $k; ?>-ftu"><?php echo $t('FT'); ?></i></span>
                        <span class="ssz-inp"><input type="number" inputmode="decimal" min="0" max="11.9" step="any" data-i="<?php echo $k; ?>-in" aria-labelledby="<?php echo $id . '-' . $k . ' ' . $id . '-' . $k; ?>-inu" aria-describedby="<?php echo $id . '-e-' . strtolower($label); ?>"><i id="<?php echo $id . '-' . $k; ?>-inu"><?php echo $t('IN'); ?></i></span>
                    </div>
                </div>
                <?php endforeach; ?>
            </div>
        </fieldset>

        <fieldset class="ssz-field" data-g="m"<?php echo $ft ? ' hidden' : ''; ?>>
            <legend class="ssz-label"><?php echo $t('ROOM'); ?></legend>
            <div class="ssz-nums">
                <?php foreach (['l' => 'LENGTH', 'w' => 'WIDTH', 'h' => 'HEIGHT'] as $k => $label) : ?>
                <label class="ssz-num"><span><?php echo $t($label); ?></span><span class="ssz-inp"><input type="number" inputmode="decimal" min="0" step="any" data-i="<?php echo $k; ?>-m" aria-describedby="<?php echo $id . '-e-' . strtolower($label); ?>"><i><?php echo $t('M'); ?></i></span></label>
                <?php endforeach; ?>
            </div>
        </fieldset>
        <div class="ssz-errs">
            <p class="ssz-err" id="<?php echo $id; ?>-e-length" data-e="length" hidden></p>
            <p class="ssz-err" id="<?php echo $id; ?>-e-width" data-e="width" hidden></p>
            <p class="ssz-err" id="<?php echo $id; ?>-e-height" data-e="height" hidden></p>
        </div>

        <fieldset class="ssz-field">
            <legend class="ssz-label"><?php echo $t('SURFACES'); ?></legend>
            <div class="ssz-nums">
                <label class="ssz-num"><span><?php echo $t('GLASS'); ?></span><span class="ssz-inp"><input type="number" inputmode="decimal" min="0" step="any" data-i="glass" aria-describedby="<?php echo $id; ?>-e-glass <?php echo $id; ?>-hint"><i data-o="aunit"></i></span></label>
                <label class="ssz-num"><span><?php echo $t('MASONRY'); ?></span><span class="ssz-inp"><input type="number" inputmode="decimal" min="0" step="any" data-i="masonry" aria-describedby="<?php echo $id; ?>-e-masonry <?php echo $id; ?>-hint"><i data-o="aunit"></i></span></label>
            </div>
            <p class="ssz-err" id="<?php echo $id; ?>-e-glass" data-e="glass" hidden></p>
            <p class="ssz-err" id="<?php echo $id; ?>-e-masonry" data-e="masonry" hidden></p>
            <p class="ssz-hint" id="<?php echo $id; ?>-hint" data-o="areahint"></p>
            <label class="ssz-check"><input type="checkbox" data-i="log"><span><?php echo $t('LOG'); ?></span></label>
        </fieldset>

        <fieldset class="ssz-field">
            <legend class="ssz-label"><?php echo $t('HEATER'); ?></legend>
            <div class="ssz-segs">
                <label class="ssz-seg"><input type="radio" name="<?php echo $id; ?>-heater" value="electric"<?php echo $heater === 'electric' ? ' checked' : ''; ?>><span><?php echo $t('HEATER_ELECTRIC'); ?></span></label>
                <label class="ssz-seg"><input type="radio" name="<?php echo $id; ?>-heater" value="wood"<?php echo $heater === 'wood' ? ' checked' : ''; ?>><span><?php echo $t('HEATER_WOOD'); ?></span></label>
            </div>
        </fieldset>
    </form>

    <div class="ssz-out">
        <div class="ssz-result">
            <p class="ssz-kicker" data-o="kicker"><?php echo $t('RESULT_KICKER'); ?></p>
            <p class="ssz-headline" data-o="headline"><?php echo $t('RESULT_EMPTY'); ?></p>
            <p class="ssz-sub" data-o="sub"><?php echo $t('NOSCRIPT'); ?></p>
            <p class="ssz-sr" role="status" aria-live="polite" data-o="live"></p>
            <dl class="ssz-stats" data-o="stats" hidden></dl>
            <ul class="ssz-notes" data-o="notes" hidden></ul>
        </div>

        <p class="ssz-callout" role="note"><?php echo Text::_('MOD_SAUNASIZER_WARNING'); ?></p>

        <div class="ssz-box" data-o="usebox" hidden>
            <p class="ssz-h"><?php echo $t('USE_HEADING'); ?></p>
            <ul class="ssz-list" data-o="use"></ul>
        </div>

        <?php if ($showRules) : ?>
        <div class="ssz-box" data-o="rulesbox" hidden>
            <p class="ssz-h"><?php echo $t('RULES_HEADING'); ?></p>
            <div class="ssz-scroll" tabindex="0" role="region" aria-label="<?php echo $t('RULES_HEADING'); ?>">
                <table class="ssz-rules">
                    <thead><tr><th scope="col"><?php echo $t('RULES_COL_RULE'); ?></th><th scope="col"><?php echo $t('RULES_COL_SURFACE'); ?></th><th scope="col"><?php echo $t('RULES_COL_VOLUME'); ?></th></tr></thead>
                    <tbody data-o="rules"></tbody>
                </table>
            </div>
            <p class="ssz-hint" data-o="rulesnote"></p>
        </div>
        <?php endif; ?>

        <?php if ($showMethod) : ?>
        <details class="ssz-method">
            <summary><?php echo $t('METHOD_HEADING'); ?></summary>
            <ol>
                <?php for ($i = 1; $i <= 6; $i++) : ?>
                <li><?php echo Text::_('MOD_SAUNASIZER_METHOD_' . $i); ?></li>
                <?php endfor; ?>
            </ol>
        </details>
        <?php endif; ?>

        <?php if ($credit) : ?>
        <p class="ssz-credit"><?php echo Text::sprintf('MOD_SAUNASIZER_CREDIT', 'https://divelux.github.io/saunasizer-joomla/'); ?></p>
        <?php endif; ?>
    </div>
    </div>
</div>
