import React from 'react';

export const DbnLogo: React.FC<{ size?: 'sm' | 'md'; lightText?: boolean }> = ({
  size = 'md',
}) => {
  const dim = size === 'sm' ? 'w-14 h-14' : 'w-16 h-16';

  return (
    <div className="inline-flex items-center gap-2.5 select-none shrink-0">
      <img
        src="/assets/aistudio/STAR_EVENT_2.0_LOGO_PNG_256f5999.png"
        alt="Star Event Live"
        className={`${dim} rounded-full object-contain bg-black shrink-0 shadow-sm`}
      />
    </div>
  );
};

export const RedWarningBanner: React.FC = () => {
  const msg =
    '⚠️ All tournament data older than three months from today will be permanently deleted. || ⚠️ आज से तीन महीने से पुराना टूर्नामेंट डेटा स्थायी रूप से हटाया जाएगा. || ⚠️ आजपासून तीन महिन्यांपेक्षा जुना स्पर्धेचा डेटा कायमचा हटवला जाईल.';
  return (
    <div className="w-full bg-white border-y border-red-400 overflow-hidden py-1.5 text-[13px] font-medium text-red-600 select-none">
      <div className="animate-dbn-marquee">
        <span className="px-6">{msg}</span>
        <span className="px-6">{msg}</span>
      </div>
    </div>
  );
};
