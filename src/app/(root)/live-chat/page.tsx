import Header from '@/app/(web)/_components/header';
import { auth } from 'auth';
import Script from 'next/script';
import LiveChatClient from './_components/live-support-client';

export default async function LiveChatPage() {
  const session = await auth();
  const user = session?.user;

  return (
    <>
      <Script
        id='tawk-chat-loader'
        strategy='afterInteractive'
        dangerouslySetInnerHTML={{
          __html: `
            var Tawk_API=Tawk_API||{}, Tawk_LoadStart=new Date();
            (function(){
              var s1=document.createElement("script"),s0=document.getElementsByTagName("script")[0];
              s1.async=true;
              s1.src="https://embed.tawk.to/694103cf70e50c197d1a2e63/1jgd8stqq";
              s1.charset="UTF-8";
              s1.setAttribute("crossorigin","*");
              s0.parentNode.insertBefore(s1,s0);
            })();
          `
        }}
      />
      {/* 
    // s1.src="https://embed.tawk.to/694103cf70e50c197d1a2e63/1jcivdp5h";
 */}

      <section className='text-white'>
        <Header showNavigation={false} />
        <LiveChatClient
          userEmail={user?.email || undefined}
          userName={user?.name || undefined}
        />
      </section>
    </>
  );
}
