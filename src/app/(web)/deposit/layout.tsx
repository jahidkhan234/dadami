import React from 'react';
import Header from '../_components/header';

const layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div>
      <Header showNavigation={false} />
      {children}
    </div>
  );
};

export default layout;
