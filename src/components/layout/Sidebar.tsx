import {
  ChevronLeft,
  ChevronRight,
  CloudSun,
  Coins,
  Film,
  Globe,
  Newspaper,
  Settings,
} from 'lucide-react';
import type { TranslationDictionary } from '../../i18n/translations';
import { MODULE_REGISTRY } from '../../modules/registry';
import type { ModuleDefinition, ModuleId } from '../../types/app';

interface SidebarProps {
  activeModule: ModuleId;
  onSelectModule: (id: ModuleId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  t: TranslationDictionary;
}

function ModuleIcon({
  name,
  className = 'w-5 h-5 shrink-0',
}: {
  name: ModuleDefinition['iconName'];
  className?: string;
}) {
  switch (name) {
    case 'CloudSun':
      return <CloudSun className={className} aria-hidden="true" />;
    case 'Newspaper':
      return <Newspaper className={className} aria-hidden="true" />;
    case 'Coins':
      return <Coins className={className} aria-hidden="true" />;
    case 'Globe':
      return <Globe className={className} aria-hidden="true" />;
    case 'Film':
      return <Film className={className} aria-hidden="true" />;
    case 'Settings':
      return <Settings className={className} aria-hidden="true" />;
  }
}

export function Sidebar({
  activeModule,
  onSelectModule,
  collapsed,
  onToggleCollapse,
  t,
}: SidebarProps) {
  const primaryModules = MODULE_REGISTRY.filter((m) => m.group === 'primary');
  const systemModules = MODULE_REGISTRY.filter((m) => m.group === 'system');

  const renderItem = (mod: ModuleDefinition) => {
    const label = t[mod.labelKey];
    const isActive = activeModule === mod.id && mod.enabled;

    if (!mod.enabled) {
      return (
        <button
          key={mod.id}
          type="button"
          disabled
          aria-disabled="true"
          title={`${label} — ${t.comingSoon}`}
          className={`w-full flex items-center ${
            collapsed ? 'justify-center px-2' : 'justify-between px-3.5'
          } py-2.5 rounded-xl text-sm text-[#6A527A]/65 dark:text-[#D6BEDC]/55 cursor-not-allowed select-none transition-colors min-h-[44px]`}
        >
          <span className="flex items-center gap-3 min-w-0">
            <ModuleIcon name={mod.iconName} className="w-5 h-5 shrink-0 opacity-75" />
            {!collapsed && <span className="truncate font-medium">{label}</span>}
          </span>
          {!collapsed && (
            <span className="text-[11px] font-medium text-[#6A527A]/75 dark:text-[#D6BEDC]/65 whitespace-nowrap shrink-0 ml-2">
              {t.comingSoon}
            </span>
          )}
        </button>
      );
    }

    return (
      <button
        key={mod.id}
        type="button"
        onClick={() => onSelectModule(mod.id)}
        aria-current={isActive ? 'page' : undefined}
        title={collapsed ? label : undefined}
        className={`w-full flex items-center ${
          collapsed ? 'justify-center px-2' : 'justify-start gap-3 px-3'
        } py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer min-h-[42px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E54F6D] ${
          isActive
            ? 'bg-[#FAE3E3] dark:bg-[#39244A] text-[#261633] dark:text-[#FDF2F4] font-semibold'
            : 'text-[#6A527A] dark:text-[#D6BEDC] hover:bg-[#FAE3E3]/55 dark:hover:bg-[#39244A]/65 hover:text-[#261633] dark:hover:text-[#FDF2F4]'
        }`}
      >
        <ModuleIcon
          name={mod.iconName}
          className={`w-[18px] h-[18px] shrink-0 ${
            isActive ? 'text-[#E54F6D] dark:text-[#74D3AE]' : ''
          }`}
        />
        {!collapsed && <span className="truncate whitespace-nowrap">{label}</span>}
      </button>
    );
  };

  return (
    <aside
      aria-label="Primary navigation"
      className={`hidden md:flex flex-col shrink-0 bg-white dark:bg-[#2B1B38] border-r border-[#ECCAD1] dark:border-[#513666] transition-[width] duration-200 ease-out sticky top-0 h-screen ${
        collapsed ? 'w-[72px]' : 'w-60'
      }`}
    >
      {/* Brand + Collapse Toggle */}
      <div
        className={`h-14 flex items-center ${
          collapsed ? 'justify-center px-2' : 'justify-between px-4'
        } border-b border-[#ECCAD1] dark:border-[#513666] shrink-0`}
      >
        {!collapsed && (
          <button
            type="button"
            onClick={() => onSelectModule('weather')}
            className="flex items-center gap-2 text-left focus-visible:outline-2 focus-visible:outline-[#E54F6D] rounded-md cursor-pointer"
          >
            <CloudSun className="w-5 h-5 text-[#E54F6D] shrink-0" aria-hidden="true" />
            <span className="text-[17px] font-extrabold tracking-tight text-[#261633] dark:text-[#FDF2F4] whitespace-nowrap">
              {t.appName}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? t.expandSidebar : t.collapseSidebar}
          title={collapsed ? t.expandSidebar : t.collapseSidebar}
          className="w-9 h-9 rounded-lg flex items-center justify-center text-[#6A527A] dark:text-[#D6BEDC] hover:bg-[#FAE3E3] dark:hover:bg-[#39244A] hover:text-[#261633] dark:hover:text-[#FDF2F4] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E54F6D]"
        >
          {collapsed ? (
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          ) : (
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Primary Modules */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {primaryModules.map(renderItem)}
      </nav>

      {/* System / Settings */}
      <div className="p-3 border-t border-[#ECCAD1] dark:border-[#513666] space-y-1">
        {systemModules.map(renderItem)}
      </div>
    </aside>
  );
}
