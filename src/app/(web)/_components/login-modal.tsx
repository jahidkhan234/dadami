import LoginFormMobile from '@/app/(root)/auth/_components/forms/login-form';
import {
  ResponsiveModal,
  ResponsiveModalContent,
  ResponsiveModalDescription,
  ResponsiveModalHeader,
  ResponsiveModalTitle
} from '@/components/ui/responsive-modal';

export default function LoginModal({
  isOpen,
  onOpenChange
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <ResponsiveModal
      open={isOpen}
      onOpenChange={(open) => {
        onOpenChange(open);
      }}
    >
      <ResponsiveModalContent
        side='bottom'
        className='max-h-[85vh] border border-emerald-900/40 bg-transparent px-4 py-6 text-white shadow-2xl backdrop-blur-lg'
      >
        <ResponsiveModalHeader className='space-y-1 text-left'>
          <ResponsiveModalTitle className='text-lg font-semibold text-white'>
            Log in to continue
          </ResponsiveModalTitle>
          <ResponsiveModalDescription className='text-sm text-white/70'>
            Sign in to start playing the game.
          </ResponsiveModalDescription>
        </ResponsiveModalHeader>
        <div className='pt-4'>
          <LoginFormMobile />
        </div>
      </ResponsiveModalContent>
    </ResponsiveModal>
  );
}
