'use client';

import { XMarkIcon } from '@heroicons/react/24/outline';
import { Input } from '@heroui/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useId, useState } from 'react';

import { SearchIcon } from '@/components/icons';
import { useAuth } from '@/context/auth-context';
import { supabase } from '@/lib/supabase';

interface SearchProps {
  onSearch?: (value: string) => void;
  placeholder?: string;
}

// 検索履歴の型定義
interface SearchHistory {
  search_word: string;
}

export function Search({ onSearch, placeholder = 'Search Liver Name...' }: SearchProps) {
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryParam = searchParams.get('q') || '';
  const [value, setValue] = useState(queryParam);
  const { user } = useAuth();
  const [searchHistories, setSearchHistories] = useState<SearchHistory[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchIconId = useId();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setValue(queryParam);
  }, [queryParam]);

  // 検索履歴を取得する
  const fetchSearchHistories = useCallback(async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('liver_search_history')
        .select('search_word')
        .eq('creator_id', user.id)
        .order('modified_at', { ascending: false });

      if (error) {
        console.error('検索履歴の取得中にエラーが発生しました:', error);
        return;
      }

      const uniqueHistories: SearchHistory[] = [];
      const uniqueWords = new Set<string>();

      for (const item of data) {
        if (!uniqueWords.has(item.search_word) && uniqueHistories.length < 10) {
          uniqueWords.add(item.search_word);
          uniqueHistories.push(item);
        }
      }

      setSearchHistories(uniqueHistories);
    } catch (err) {
      console.error('検索履歴の取得中にエラーが発生しました:', err);
    }
  }, [user]);

  useEffect(() => {
    fetchSearchHistories();
  }, [fetchSearchHistories]);

  // 検索履歴を保存する関数
  const saveSearchHistory = async (searchWord: string) => {
    if (!user) return;

    try {
      const now = new Date().toISOString();
      await supabase.from('liver_search_history').insert({
        created_at: now,
        creator_id: user.id,
        modified_at: now,
        modifier_id: user.id,
        search_word: searchWord,
      });

      fetchSearchHistories();
    } catch (err) {
      console.error('検索履歴の保存中にエラーが発生しました:', err);
    }
  };

  // 検索履歴を削除する関数
  const deleteSearchHistory = async (searchWord: string, e: React.MouseEvent) => {
    e.stopPropagation();

    if (!user) return;

    try {
      const { error } = await supabase
        .from('liver_search_history')
        .delete()
        .eq('creator_id', user.id)
        .eq('search_word', searchWord);

      if (error) {
        console.error('検索履歴の削除中にエラーが発生しました:', error);
        return;
      }

      fetchSearchHistories();
    } catch (err) {
      console.error('検索履歴の削除中にエラーが発生しました:', err);
    }
  };

  // 検索を実行する関数
  const executeSearch = (searchValue: string) => {
    const trimmedValue = searchValue.trim();
    if (!trimmedValue) {
      return;
    }

    onSearch?.(trimmedValue);
    saveSearchHistory(trimmedValue);
    router.push(`/liver-search?q=${encodeURIComponent(trimmedValue)}`);
    setShowSuggestions(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
    setShowSuggestions(e.target.value.length > 0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      executeSearch(value);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setValue(suggestion);
    executeSearch(suggestion);
  };

  if (!mounted) {
    return <div className="w-full h-10 bg-content2 rounded-lg" />;
  }

  return (
    <div className="relative w-full max-w-full">
      <Input
        classNames={{
          base: 'w-full h-10',
          mainWrapper: 'h-full',
          input: 'text-sm',
          inputWrapper:
            'h-full font-normal bg-content2 hover:bg-content3/80 group-data-[focus=true]:bg-content1 border border-divider shadow-none rounded-lg',
        }}
        placeholder={placeholder}
        size="sm"
        startContent={
          <SearchIcon
            className="text-base text-default-400 pointer-events-none flex-shrink-0"
            role="img"
            aria-labelledby={searchIconId}
            aria-hidden="false"
          >
            <title id={searchIconId}>検索</title>
          </SearchIcon>
        }
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onFocus={() => value && setShowSuggestions(true)}
        onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
      />

      {/* 検索履歴サジェスト（テーマトークンに統一） */}
      {showSuggestions && searchHistories.length > 0 && (
        <div className="absolute z-30 w-full mt-1.5 bg-content1 border border-divider rounded-xl shadow-lg max-h-60 overflow-auto">
          <ul className="py-1" aria-label="検索履歴">
            {searchHistories.map((history) => (
              <li
                key={history.search_word}
                className="px-3 py-2 text-sm text-foreground hover:bg-content2 cursor-pointer flex justify-between items-center transition-colors"
                onClick={() => handleSuggestionClick(history.search_word)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSuggestionClick(history.search_word);
                  }
                }}
                aria-label={`検索履歴: ${history.search_word}`}
              >
                <span className="truncate">{history.search_word}</span>
                <button
                  type="button"
                  className="text-default-400 hover:text-danger focus-visible:outline-2 focus-visible:outline-primary ml-2 p-1 rounded-md hover:bg-content3 cursor-pointer transition-colors"
                  onClick={(e) => deleteSearchHistory(history.search_word, e)}
                  aria-label={`${history.search_word} を削除`}
                >
                  <XMarkIcon className="w-3.5 h-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
