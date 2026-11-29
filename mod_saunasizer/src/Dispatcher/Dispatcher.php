<?php

/**
 * @package     SaunaSizer
 * @subpackage  mod_saunasizer
 *
 * @copyright   (C) 2026 DIVELUX Inc. <https://diveluxsaunahat.com>
 * @license     GNU General Public License version 2 or later; see LICENSE.txt
 */

namespace Divelux\Module\Saunasizer\Site\Dispatcher;

use Joomla\CMS\Dispatcher\AbstractModuleDispatcher;
use Joomla\CMS\Helper\HelperFactoryAwareInterface;
use Joomla\CMS\Helper\HelperFactoryAwareTrait;

// phpcs:disable PSR1.Files.SideEffects
\defined('_JEXEC') or die;
// phpcs:enable PSR1.Files.SideEffects

/**
 * Dispatcher class for mod_saunasizer.
 *
 * @since  1.0.0
 */
class Dispatcher extends AbstractModuleDispatcher implements HelperFactoryAwareInterface
{
    use HelperFactoryAwareTrait;

    /**
     * Returns the layout data.
     *
     * @return  array
     *
     * @since   1.0.0
     */
    protected function getLayoutData(): array
    {
        $data   = parent::getLayoutData();
        $helper = $this->getHelperFactory()->getHelper('SaunasizerHelper');
        $params = $data['params'];

        $data['strings']    = $helper->getStrings();
        $data['unit']       = $helper->pick($params->get('unit', 'ft'), ['ft', 'm']);
        $data['heater']     = $helper->pick($params->get('heater', 'electric'), ['electric', 'wood']);
        $data['showRules']  = (bool) $params->get('show_rules', 1);
        $data['showMethod'] = (bool) $params->get('show_method', 1);
        $data['loadCss']    = (bool) $params->get('load_css', 1);
        $data['credit']     = (bool) $params->get('credit', 0);

        return $data;
    }
}
