import { Avatar, Select, SelectItem } from '@heroui/react';
import type { JSX } from 'react';

import type { Organization } from '@/lib/holodex';
import { getImageUrl } from '@/lib/image-utils';
import { sendOrganizationChangeEvent } from '@/metrics/events';

type OrgSelectorProps = {
  items: Organization[];
  selectedKey: string;
  onChange: (organization: Organization) => void;
  className?: string;
};

export default function OrgSelector({
  items,
  selectedKey,
  onChange,
  className = 'w-full md:w-60',
}: OrgSelectorProps): JSX.Element {
  const isKeyInCollection = items.some((item) => item.id === selectedKey);

  return (
    <Select
      aria-label="Organization Selector"
      data-testid="org-selector"
      className={className}
      classNames={{
        trigger:
          'bg-content2 hover:bg-content3/80 border border-divider shadow-none rounded-lg min-h-10 h-10',
        popoverContent: 'bg-content1 border border-divider',
      }}
      defaultSelectedKeys={isKeyInCollection ? [selectedKey] : []}
      selectedKeys={isKeyInCollection ? [selectedKey] : []}
      items={items}
      placeholder="組織を選択..."
      onChange={(e) => {
        const organization = items.find((i) => i.id === e.target.value);
        if (organization) {
          onChange(organization);
          sendOrganizationChangeEvent(organization);
        }
      }}
      renderValue={(selectedItems) => {
        return selectedItems.map((item) => (
          <div key={item.key} className="flex items-center gap-2 min-w-0">
            <Avatar
              alt={item.data?.name}
              className="flex-shrink-0 w-6 h-6"
              size="sm"
              src={
                item.data
                  ? getImageUrl(
                      `https://holodex.net/statics/channelImg/${item.data.channelId}/100.png`,
                    )
                  : undefined
              }
            />
            <span className="text-sm font-medium truncate">{item.data?.name}</span>
          </div>
        ));
      }}
    >
      {(organization) => (
        <SelectItem key={organization.id} textValue={organization.name}>
          <div className="flex gap-2.5 items-center">
            <Avatar
              alt={organization.name}
              className="flex-shrink-0 w-6 h-6"
              size="sm"
              src={getImageUrl(
                `https://holodex.net/statics/channelImg/${organization.channelId}/100.png`,
              )}
            />
            <span className="text-sm">{organization.name}</span>
          </div>
        </SelectItem>
      )}
    </Select>
  );
}
