import Header from '@/app/(web)/_components/header';
import { auth } from 'auth';
import Script from 'next/script';
import LiveChatClient from './_components/live-chat-client';

export default async function LiveChatPage() {
  const session = await auth();
  const user = session?.user;

  return (
    <>
      <Script
        id='crisp-chat-init'
        strategy='beforeInteractive'
        dangerouslySetInnerHTML={{
          __html: `
            window.$crisp=[];
            window.CRISP_WEBSITE_ID="033df526-60a2-49ed-ac92-e7b22cd3ae2d";
          `
        }}
      />
      <Script
        id='crisp-chat-loader'
        strategy='afterInteractive'
        dangerouslySetInnerHTML={{
          __html: `
            (function(){
              if(!document.querySelector('script[src*="crisp.chat"]')){
                d=document;
                s=d.createElement("script");
                s.src="https://client.crisp.chat/l.js";
                s.async=1;
                d.getElementsByTagName("head")[0].appendChild(s);
              }
            })();
          `
        }}
      />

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
