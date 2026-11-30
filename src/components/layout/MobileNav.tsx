import {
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

interface MobileNavProps {
  activeModule: ModuleId;
  onSelectModule: (id: ModuleId) => void;
  t: TranslationDictionary;
}

function MobileModuleIcon({
  name,
  className = 'w-5 h-5',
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

export function MobileNav({ activeModule, onSelectModule, t }: MobileNavProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#2B1B38]/95 backdrop-blur-md border-t border-[#ECCAD1] dark:border-[#513666]"
    >
      <div className="grid grid-cols-6 items-stretch max-w-full">
        {MODULE_REGISTRY.map((mod) => {
          const shortLabel = t[mod.shortLabelKey];
          const fullLabel = t[mod.labelKey];
          const isActive = activeModule === mod.id && mod.enabled;

          if (!mod.enabled) {
            return (
              <button
                key={mod.id}
                type="button"
                disabled
                aria-disabled="true"
                title={`${fullLabel} — ${t.comingSoon}`}
                className="flex flex-col items-center justify-center py-2 px-0.5 min-h-[56px] text-[#6A527A]/55 dark:text-[#D6BEDC]/50 cursor-not-allowed select-none"
              >
                <MobileModuleIcon name={mod.iconName} className="w-[18px] h-[18px] opacity-70" />
                <span className="mt-1 text-[10px] leading-tight font-medium truncate max-w-full px-0.5">
                  {shortLabel}
                </span>
              </button>
            );
          }

          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => onSelectModule(mod.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center py-1.5 px-0.5 min-h-[52px] cursor-pointer transition-colors ${
                isActive
                  ? 'text-[#E54F6D] dark:text-[#74D3AE]'
                  : 'text-[#6A527A] dark:text-[#D6BEDC] hover:text-[#261633] dark:hover:text-[#FDF2F4]'
              }`}
            >
              <MobileModuleIcon name={mod.iconName} className="w-[18px] h-[18px]" />
              <span className="mt-1 text-[10px] leading-tight font-semibold truncate max-w-full px-0.5">
                {shortLabel}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
