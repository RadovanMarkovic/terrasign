import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import StatusBadge from '@/components/StatusBadge';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Search as SearchIcon } from 'lucide-react';

const SearchPage = () => {
  const { searchCases } = useApp();
  const [query, setQuery] = useState('');
  const results = query.length >= 2 ? searchCases(query) : [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold">Search Cases</h1>
      <div className="relative max-w-lg">
        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by contract #, parcel, name, status..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          className="pl-10"
        />
      </div>
      {query.length >= 2 && (
        <Card>
          <CardContent className="p-4">
            {results.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No results found.</p>
            ) : (
              <div className="divide-y">
                {results.map(c => (
                  <Link key={c.id} to={`/cases/${c.id}`} className="flex items-center justify-between py-3 hover:bg-muted/50 px-2 -mx-2 rounded transition-colors">
                    <div>
                      <p className="text-sm font-medium">{c.contractNumber}</p>
                      <p className="text-xs text-muted-foreground">{c.property.address} · {c.participants.map(p => p.name).join(', ')}</p>
                    </div>
                    <StatusBadge status={c.status} />
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default SearchPage;
