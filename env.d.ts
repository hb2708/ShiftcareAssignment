/// <reference types="react-native" />
/// <reference types="react" />

declare module '*.png';
declare module '*.jpg';
declare module '*.jpeg';
declare module '*.svg' {
  import React from 'react';
  const content: React.FC<any>;
  export default content;
}
