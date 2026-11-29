<?php

/**
 * @package     SaunaSizer
 * @subpackage  mod_saunasizer
 *
 * @copyright   (C) 2026 DIVELUX Inc. <https://diveluxsaunahat.com>
 * @license     GNU General Public License version 2 or later; see LICENSE.txt
 */

\defined('_JEXEC') or die;

use Joomla\CMS\Extension\Service\Provider\HelperFactory;
use Joomla\CMS\Extension\Service\Provider\Module;
use Joomla\CMS\Extension\Service\Provider\ModuleDispatcherFactory;
use Joomla\DI\Container;
use Joomla\DI\ServiceProviderInterface;

return new class () implements ServiceProviderInterface {
    /**
     * Registers the service provider with a DI container.
     *
     * @param   Container  $container  The DI container.
     *
     * @return  void
     */
    public function register(Container $container): void
    {
        $container->registerServiceProvider(new ModuleDispatcherFactory('\\Divelux\\Module\\Saunasizer'));
        $container->registerServiceProvider(new HelperFactory('\\Divelux\\Module\\Saunasizer\\Site\\Helper'));
        $container->registerServiceProvider(new Module());
    }
};
