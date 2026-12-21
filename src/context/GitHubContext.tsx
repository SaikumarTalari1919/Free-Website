import React, { createContext, useContext, useEffect, useState } from 'react';
import { FALLBACK_RELEASE, fetchGitHubData, type LiveGitHubData } from '../services/github';

const DEFAULT_STATE: LiveGitHubData = {
  isLive: false,
  repo: null,
  latestRelease: FALLBACK_RELEASE,
  totalReleaseDownloads: null,
  commits: [],
  contributors: [],
};

const GitHubContext = createContext<LiveGitHubData>(DEFAULT_STATE);

export const GitHubProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<LiveGitHubData>(DEFAULT_STATE);

  useEffect(() => {
    let active = true;
    fetchGitHubData().then((result) => {
      if (active) setData(result);
    });
    return () => {
      active = false;
    };
  }, []);

  return <GitHubContext.Provider value={data}>{children}</GitHubContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export function useGitHubData(): LiveGitHubData {
  return useContext(GitHubContext);
}
