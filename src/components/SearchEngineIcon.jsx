import React from 'react';
import { FaGoogle, FaYoutube } from 'react-icons/fa';
import { BiLogoBing } from 'react-icons/bi';
import { SiBrave, SiDuckduckgo } from 'react-icons/si';

/** Renders the brand icon for a supported search engine. */
const SearchEngineIcon = ({ engine = 'Google', size = 18 }) => {
  switch (engine) {
    case 'DuckDuckGo':
      return <SiDuckduckgo size={size} />;
    case 'Bing':
      return <BiLogoBing size={size + 2} />;
    case 'Brave':
      return <SiBrave size={size} />;
    case 'YouTube':
      return <FaYoutube size={size + 1} />;
    case 'Google':
    default:
      return <FaGoogle size={size} />;
  }
};

export default SearchEngineIcon;
