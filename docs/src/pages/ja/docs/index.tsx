import { DocPage } from '../../(docs)/docs/[...slug]';

export default function Page() {
  return <DocPage lang="ja" seoTitle="Plumeria — React のスタイルを型安全に書けるライブラリ" />;
}

export const getConfig = async () => {
  return {
    render: 'static',
  } as const;
};
