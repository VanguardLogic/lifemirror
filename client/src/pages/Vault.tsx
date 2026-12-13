import React, { useEffect, useState, useCallback } from 'react';
import { ExternalLink, Eye, EyeOff, Key, Lock, Plus, Search, Trash2, User } from 'lucide-react';
import { useApi } from '../services/api';
import type { PreviewAsset } from '../services/previewStore';

const Vault: React.FC = () => {
  const { request } = useApi();
  const [assets, setAssets] = useState<PreviewAsset[]>([]);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState('link');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState('Social');
  const [showPassword, setShowPassword] = useState<{ [key: string]: boolean }>({});

  const fetchAssets = useCallback(async () => {
    try {
      const data = await request<PreviewAsset[]>('assets');
      if (data) setAssets(data);
    } catch (error) {
      console.error('Failed to fetch assets', error);
    }
  }, [request]);

  useEffect(() => {
    let active = true;
    request<PreviewAsset[]>('assets')
      .then((data) => {
        if (active && data) setAssets(data);
      })
      .catch((error) => console.error('Failed to fetch assets', error));
    return () => {
      active = false;
    };
  }, [request]);

  const handleAddAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await request('assets', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          type,
          username: type === 'password' ? username.trim() : undefined,
          password: type === 'password' ? password : undefined,
          url: type === 'link' || type === 'password' ? url.trim() : undefined,
          category,
        }),
      });
      setIsModalOpen(false);
      setName('');
      setUsername('');
      setPassword('');
      setUrl('');
      fetchAssets();
    } catch (error) {
      console.error('Failed to add asset', error);
    }
  };

  const deleteAsset = async (id: string) => {
    try {
      await request(`assets/${id}`, { method: 'DELETE' });
      setAssets((prev) => prev.filter((a) => a._id !== id));
    } catch (error) {
      console.error('Failed to delete', error);
    }
  };

  const filtered = assets.filter((a) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      a.name.toLowerCase().includes(q) ||
      a.category.toLowerCase().includes(q) ||
      (a.url && a.url.toLowerCase().includes(q))
    );
  });

  const groupedAssets = filtered.reduce((acc, curr) => {
    if (!acc[curr.category]) acc[curr.category] = [];
    acc[curr.category].push(curr);
    return acc;
  }, {} as { [key: string]: PreviewAsset[] });

  return (
    <div className="page-grid">
      {isModalOpen && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Add vault item">
          <div className="modal-dialog">
            <h3>Add vault item</h3>
            <form onSubmit={handleAddAsset}>
              <div className="modal-form-group">
                <label htmlFor="vault-name">Name</label>
                <input
                  id="vault-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="GitHub"
                />
              </div>
              <div className="modal-form-row">
                <div className="modal-form-group">
                  <label htmlFor="vault-type">Type</label>
                  <select id="vault-type" value={type} onChange={(e) => setType(e.target.value)}>
                    <option value="link">Bookmark</option>
                    <option value="password">Password</option>
                    <option value="credential">Credential</option>
                    <option value="note">Note</option>
                  </select>
                </div>
                <div className="modal-form-group">
                  <label htmlFor="vault-cat">Category</label>
                  <select id="vault-cat" value={category} onChange={(e) => setCategory(e.target.value)}>
                    <option value="Social">Social</option>
                    <option value="Work">Work</option>
                    <option value="Shopping">Shopping</option>
                    <option value="Finance">Finance</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              {(type === 'link' || type === 'password') && (
                <div className="modal-form-group">
                  <label htmlFor="vault-url">URL</label>
                  <input
                    id="vault-url"
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://example.com"
                  />
                </div>
              )}
              {type === 'password' && (
                <>
                  <div className="modal-form-group">
                    <label htmlFor="vault-user">Username</label>
                    <input
                      id="vault-user"
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                    />
                  </div>
                  <div className="modal-form-group">
                    <label htmlFor="vault-pass">Password</label>
                    <input
                      id="vault-pass"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </>
              )}
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card span-all">
        <div className="card-header vault-header">
          <div className="vault-title-group">
            <Lock size={17} strokeWidth={1.75} className="text-accent" />
            <h3>Digital vault</h3>
          </div>
          <div className="vault-controls">
            <div className="search-input-wrapper">
              <Search size={15} strokeWidth={1.75} />
              <input
                type="search"
                placeholder="Search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search vault"
              />
            </div>
            <button type="button" className="btn-primary btn-sm" onClick={() => setIsModalOpen(true)}>
              <Plus size={15} strokeWidth={1.75} />
              <span>Add item</span>
            </button>
          </div>
        </div>

        {Object.keys(groupedAssets).map((cat) => (
          <div key={cat} className="vault-section">
            <h4 className="vault-category">{cat}</h4>
            <ul className="vault-list">
              {groupedAssets[cat].map((asset) => (
                <li key={asset._id} className="vault-row">
                  <div className="vault-row-main">
                    <div className="vault-row-title">
                      <strong>{asset.name}</strong>
                      <span className="status-badge neutral">{asset.type}</span>
                    </div>
                    {asset.url && (
                      <a href={asset.url} target="_blank" rel="noreferrer" className="vault-link">
                        <span>{asset.url}</span>
                        <ExternalLink size={12} strokeWidth={1.75} />
                      </a>
                    )}
                    {asset.username && (
                      <div className="vault-meta">
                        <User size={13} strokeWidth={1.75} />
                        <span>{asset.username}</span>
                      </div>
                    )}
                    {asset.password && (
                      <div className="vault-meta">
                        <Key size={13} strokeWidth={1.75} />
                        <span className="mono-meta">
                          {showPassword[asset._id] ? asset.password : '••••••••••••'}
                        </span>
                        <button
                          type="button"
                          className="icon-btn subtle"
                          onClick={() =>
                            setShowPassword((prev) => ({ ...prev, [asset._id]: !prev[asset._id] }))
                          }
                          aria-label="Toggle password visibility"
                        >
                          {showPassword[asset._id] ? (
                            <EyeOff size={14} strokeWidth={1.75} />
                          ) : (
                            <Eye size={14} strokeWidth={1.75} />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    className="icon-btn subtle danger-hover"
                    onClick={() => deleteAsset(asset._id)}
                    aria-label={`Delete ${asset.name}`}
                  >
                    <Trash2 size={15} strokeWidth={1.75} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}

        {filtered.length === 0 && (
          <p className="empty-state">
            {assets.length === 0 ? 'Your vault is empty' : 'No matching items'}
          </p>
        )}
      </div>
    </div>
  );
};

export default Vault;
