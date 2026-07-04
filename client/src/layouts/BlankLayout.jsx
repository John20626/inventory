import React from 'react';
import { Outlet } from 'react-router-dom';

export default function BlankLayout() {
  return (
    <div className="min-h-screen w-screen bg-[#090d16] text-[#f3f4f6]">
      <Outlet />
    </div>
  );
}
