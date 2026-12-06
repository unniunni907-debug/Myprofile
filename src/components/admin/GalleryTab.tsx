import React, { useState } from 'react';
import { 
  Camera, 
  Plus, 
  Upload, 
  Trash2, 
  Star, 
  Eye, 
  EyeOff, 
  Edit3, 
  MapPin, 
  Sliders, 
  Loader2, 
  X, 
  CheckCircle2,
  Tag,
  ExternalLink,
  Shield,
  ShoppingBag,
  Sparkles,
  Link as LinkIcon
} from 'lucide-react';
import { GalleryItem, PhotoCategory } from '../../types';
import { api } from '../../services/api';

interface GalleryTabProps {
  gallery: GalleryItem[];
  onGalleryChange: (gallery: GalleryItem[]) => void;
}

const photoCategories: PhotoCategory[] = [
  'Bahrain',
  'Portrait',
  'Wedding',
  'Landscape',
  'Street',
  'Creative',
  'Events',
  'Other',
];

const stockPlatformsList = [
  { id: 'Shutterstock', name: 'Shutterstock', sampleUrl: 'https://www.shutterstock.com/image-photo/bahrain-financial-harbour-skyline-manama-sunset-2051839211' },
  { id: 'Adobe Stock', name: 'Adobe Stock', sampleUrl: 'https://stock.adobe.com/images/bahrain-skyline-manama/182739182' },
  { id: 'Getty Images', name: 'Getty Images / iStock', sampleUrl: 'https://www.gettyimages.com/photos/bahrain-skyline' },
  { id: 'Unsplash', name: 'Unsplash', sampleUrl: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1600&auto=format&fit=crop&q=85' },
  { id: 'Freepik', name: 'Freepik', sampleUrl: 'https://www.freepik.com/free-photo/modern-city-skyline-bahrain_2984712.htm' },
  { id: 'Behance', name: 'Behance Portfolio', sampleUrl: 'https://www.behance.net/gallery/12345/Bahrain-Architecture' },
  { id: '500px', name: '500px', sampleUrl: 'https://500px.com/photo/123456/manama-night' },
  { id: 'Custom', name: 'Custom Stock / Purchase Link', sampleUrl: 'https://...' },
];

export const GalleryTab: React.FC<GalleryTabProps> = ({ gallery, onGalleryChange }) => {
  const [editingItem, setEditingItem] = useState<Partial<GalleryItem> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Quick Stock Auto-Extractor State
  const [quickStockUrl, setQuickStockUrl] = useState('');
  const [isExtractingQuick, setIsExtractingQuick] = useState(false);
  const [quickExtractedItem, setQuickExtractedItem] = useState<{
    imageUrl: string;
    title: string;
    description: string;
    stockPlatform: string;
    category: PhotoCategory;
    externalUrl: string;
    location: string;
    tags: string[];
  } | null>(null);

  // Modal Auto-Extract State
  const [isExtractingModal, setIsExtractingModal] = useState(false);
  const [lastAutoExtractedUrl, setLastAutoExtractedUrl] = useState('');

  const filteredList = filterCategory === 'All'
    ? gallery
    : gallery.filter(g => g.category === filterCategory);

  const handleCreateNew = (isStock = false) => {
    setEditingItem({
      title: isStock ? 'Bahrain Fine Art Stock Photo' : '',
      category: 'Bahrain',
      cloudinaryUrl: isStock 
        ? 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1200&auto=format&fit=crop&q=80'
        : 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1200&auto=format&fit=crop&q=80',
      description: isStock ? 'Licensed stock photograph available for commercial purchase and editorial usage.' : '',
      location: 'Manama, Bahrain',
      cameraInfo: 'Sony A7 IV + 24-70mm GM II',
      settings: 'f/2.8, 1/500s, ISO 100',
      tags: ['Bahrain', 'Photography', isStock ? 'Stock' : 'FineArt'],
      featured: false,
      published: true,
      displayOrder: gallery.length + 1,
      externalUrl: isStock ? 'https://www.shutterstock.com' : '',
      stockPlatform: isStock ? 'Shutterstock' : '',
      isProtected: true,
      watermarkText: '© Unni Bindulal — All Rights Reserved',
    });
    setIsNew(true);
  };

  const handleEdit = (item: GalleryItem) => {
    setEditingItem({ 
      ...item,
      isProtected: item.isProtected !== false,
      watermarkText: item.watermarkText || '© Unni Bindulal — All Rights Reserved',
    });
    setIsNew(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this photograph permanently?')) return;
    try {
      await api.deleteGalleryItem(id);
      onGalleryChange(gallery.filter(g => g.id !== id));
      setStatusMessage('Photo deleted successfully.');
    } catch (err: any) {
      alert('Delete failed: ' + err.message);
    }
  };

  const handleToggleFeatured = async (item: GalleryItem) => {
    try {
      const updated = await api.updateGalleryItem(item.id, { featured: !item.featured });
      onGalleryChange(gallery.map(g => g.id === item.id ? updated : g));
    } catch (err: any) {
      alert('Update failed: ' + err.message);
    }
  };

  const handleTogglePublished = async (item: GalleryItem) => {
    try {
      const updated = await api.updateGalleryItem(item.id, { published: !item.published });
      onGalleryChange(gallery.map(g => g.id === item.id ? updated : g));
    } catch (err: any) {
      alert('Update failed: ' + err.message);
    }
  };

  const handleBulkUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setStatusMessage('Uploading and processing protected images...');

    try {
      const newItems: GalleryItem[] = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const base64 = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        });

        const uploadRes = await api.uploadToCloudinary(base64, 'unni_gallery');
        const created = await api.createGalleryItem({
          title: file.name.replace(/\.[^/.]+$/, ''),
          category: 'Bahrain',
          cloudinaryUrl: uploadRes.secure_url,
          cloudinaryPublicId: uploadRes.public_id,
          location: 'Bahrain',
          cameraInfo: 'Sony Alpha',
          featured: false,
          published: true,
          displayOrder: gallery.length + i + 1,
          isProtected: true,
          watermarkText: '© Unni Bindulal — All Rights Reserved',
        });
        newItems.push(created);
      }

      onGalleryChange([...newItems, ...gallery]);
      setStatusMessage(`Successfully uploaded ${newItems.length} protected photos!`);
    } catch (err: any) {
      alert('Upload failed: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSingleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingItem) return;

    setUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = reader.result as string;
        const uploadRes = await api.uploadToCloudinary(base64, 'unni_gallery');
        setEditingItem(prev => prev ? { 
          ...prev, 
          cloudinaryUrl: uploadRes.secure_url,
          cloudinaryPublicId: uploadRes.public_id 
        } : null);
        setUploading(false);
      };
      reader.readAsDataURL(file);
    } catch (err: any) {
      setUploading(false);
      alert('Upload failed: ' + err.message);
    }
  };

  const detectPlatformFromUrl = (url: string) => {
    const lower = url.toLowerCase();
    if (lower.includes('stock.adobe.com') || lower.includes('adobe.com')) return 'Adobe Stock';
    if (lower.includes('shutterstock.com')) return 'Shutterstock';
    if (lower.includes('gettyimages.com') || lower.includes('istockphoto.com')) return 'Getty Images';
    if (lower.includes('unsplash.com')) return 'Unsplash';
    if (lower.includes('freepik.com')) return 'Freepik';
    if (lower.includes('behance.net')) return 'Behance';
    if (lower.includes('500px.com')) return '500px';
    if (lower.includes('flickr.com')) return 'Flickr';
    return null;
  };

  // Automatic Stock URL Extraction Handler for Edit Modal
  const handleAutoExtractForModal = async (urlToFetch: string) => {
    if (!urlToFetch || urlToFetch.length < 5 || urlToFetch === lastAutoExtractedUrl) return;

    setIsExtractingModal(true);
    setLastAutoExtractedUrl(urlToFetch);

    try {
      const result = await api.extractStockPreview(urlToFetch);
      if (result.success && result.imageUrl) {
        setEditingItem(prev => {
          if (!prev) return null;
          return {
            ...prev,
            cloudinaryUrl: result.imageUrl || prev.cloudinaryUrl,
            title: (!prev.title || prev.title === 'Bahrain Fine Art Stock Photo' || prev.title.trim() === '') ? result.title : prev.title,
            stockPlatform: result.stockPlatform || prev.stockPlatform || 'Shutterstock',
            externalUrl: result.externalUrl || prev.externalUrl,
            description: result.description || prev.description,
            category: (prev.category === 'Bahrain' && result.category) ? result.category : prev.category,
            tags: result.tags && result.tags.length > 0 ? result.tags : prev.tags,
            isProtected: true,
          };
        });
        setStatusMessage(`✨ Auto-extracted photo preview from ${result.stockPlatform}!`);
      }
    } catch (err: any) {
      console.warn('Auto-extraction note:', err.message);
    } finally {
      setIsExtractingModal(false);
    }
  };

  const handleExternalUrlChange = (val: string) => {
    const detected = detectPlatformFromUrl(val);
    setEditingItem(prev => {
      if (!prev) return null;
      return {
        ...prev,
        externalUrl: val,
        stockPlatform: detected || prev.stockPlatform || 'Shutterstock'
      };
    });

    // If a full valid link is pasted, auto-trigger extraction
    if (val.startsWith('http') && val.length > 15) {
      handleAutoExtractForModal(val);
    }
  };

  // Quick Top Stock Extractor Handler
  const handleQuickExtract = async (urlOverride?: string) => {
    const targetUrl = (urlOverride || quickStockUrl).trim();
    if (!targetUrl) {
      alert('Please enter a valid stock photo URL (Shutterstock, Adobe Stock, Unsplash, Getty, etc.)');
      return;
    }

    setIsExtractingQuick(true);
    setQuickExtractedItem(null);

    try {
      const result = await api.extractStockPreview(targetUrl);
      if (result.success) {
        setQuickExtractedItem(result);
        setStatusMessage(`✨ Photo preview successfully emulated from ${result.stockPlatform}!`);
      }
    } catch (err: any) {
      alert('Failed to extract stock photo: ' + err.message);
    } finally {
      setIsExtractingQuick(false);
    }
  };

  // 1-Click Add Quick Extracted Photo to Live Gallery
  const handleAddQuickExtractedToGallery = async () => {
    if (!quickExtractedItem) return;

    setSaving(true);
    try {
      const created = await api.createGalleryItem({
        title: quickExtractedItem.title || 'Stock Photograph',
        category: quickExtractedItem.category || 'Bahrain',
        cloudinaryUrl: quickExtractedItem.imageUrl,
        description: quickExtractedItem.description || `Stock photo available on ${quickExtractedItem.stockPlatform}`,
        location: quickExtractedItem.location || 'Bahrain',
        cameraInfo: 'Pro Stock Shot',
        tags: quickExtractedItem.tags || ['Stock', quickExtractedItem.stockPlatform],
        featured: false,
        published: true,
        displayOrder: gallery.length + 1,
        externalUrl: quickExtractedItem.externalUrl,
        stockPlatform: quickExtractedItem.stockPlatform,
        isProtected: true,
        watermarkText: '© Unni Bindulal — All Rights Reserved',
      });

      onGalleryChange([created, ...gallery]);
      setStatusMessage(`✨ "${created.title}" added to your live gallery with auto-licensing redirect!`);
      setQuickExtractedItem(null);
      setQuickStockUrl('');
    } catch (err: any) {
      alert('Failed to save to gallery: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem?.title || !editingItem?.cloudinaryUrl) {
      alert('Title and Image URL are required.');
      return;
    }

    setSaving(true);
    try {
      if (isNew) {
        const created = await api.createGalleryItem(editingItem);
        onGalleryChange([created, ...gallery]);
        setStatusMessage('Photo added to gallery successfully!');
      } else {
        const updated = await api.updateGalleryItem(editingItem.id!, editingItem);
        onGalleryChange(gallery.map(g => g.id === updated.id ? updated : g));
        setStatusMessage('Photo details and stock link updated!');
      }
      setEditingItem(null);
    } catch (err: any) {
      alert('Save failed: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-white/8">
        <div>
          <h2 className="text-xl font-bold text-white font-display flex items-center gap-2">
            <Camera className="w-5 h-5 text-amber-400" />
            <span>Photography & Stock Photo Manager</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Upload protected high-res photos, embed Shutterstock / Adobe Stock links, enable anti-theft masks, and manage Bahrain locations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs font-mono tracking-wider uppercase transition-all shadow-lg shadow-amber-500/20 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? 'Uploading...' : 'Bulk Upload'}</span>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleBulkUpload}
              className="hidden"
            />
          </label>

          <button
            onClick={() => handleCreateNew(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold text-xs font-mono border border-amber-500/40 transition-all"
            title="Add photo from Shutterstock, Adobe Stock or Getty"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-amber-400" />
            <span>Embed Stock Photo</span>
          </button>

          <button
            onClick={() => handleCreateNew(false)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs font-mono border border-white/15 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Single Photo</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs font-mono flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-emerald-400 hover:text-white">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Quick Stock Auto-Extractor Banner */}
      <div className="p-5 rounded-3xl bg-gradient-to-r from-amber-500/10 via-purple-500/10 to-blue-500/10 border border-amber-500/25 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white font-display flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
              <span>Instant Stock Photo Auto-Extractor & Link Emulator</span>
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">
              Paste any stock photo link from <strong className="text-amber-300">Shutterstock</strong>, <strong className="text-amber-300">Adobe Stock</strong>, <strong className="text-amber-300">Getty Images</strong>, or <strong className="text-amber-300">Unsplash</strong>. The photo, title & licensing tags will be extracted automatically!
            </p>
          </div>
          
          <div className="flex items-center gap-1.5 self-start md:self-auto">
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-mono text-emerald-300 flex items-center gap-1">
              <Shield className="w-3 h-3" />
              <span>Anti-Download Mask Auto-Applied</span>
            </span>
          </div>
        </div>

        {/* Input Bar */}
        <div className="flex flex-col sm:flex-row items-stretch gap-2">
          <div className="relative flex-1">
            <LinkIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-400/70 pointer-events-none" />
            <input
              type="url"
              value={quickStockUrl}
              onChange={(e) => setQuickStockUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleQuickExtract();
                }
              }}
              placeholder="Paste Shutterstock, Adobe Stock, Getty, or Unsplash photo link here..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-black/60 border border-white/15 text-white text-xs font-mono placeholder:text-slate-500 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
            />
          </div>

          <button
            onClick={() => handleQuickExtract()}
            disabled={isExtractingQuick || !quickStockUrl.trim()}
            className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-bold text-xs font-mono tracking-wider uppercase transition-all shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
          >
            {isExtractingQuick ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Extracting...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Fetch & Show Photo</span>
              </>
            )}
          </button>
        </div>

        {/* Quick Sample Links to Try */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-white/5 text-[11px] font-mono text-slate-400">
          <span className="text-slate-400">⚡ Try Sample Links:</span>
          {stockPlatformsList.slice(0, 4).map(sample => (
            <button
              key={sample.id}
              onClick={() => {
                setQuickStockUrl(sample.sampleUrl);
                handleQuickExtract(sample.sampleUrl);
              }}
              className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 hover:text-amber-300 border border-white/10 transition-colors text-[10px]"
            >
              {sample.name} Example
            </button>
          ))}
        </div>

        {/* Live Extracted Preview Card (Shows Immediately!) */}
        {quickExtractedItem && (
          <div className="p-4 rounded-2xl bg-black/70 border border-amber-400/40 shadow-2xl space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-xs font-bold text-emerald-300 font-mono uppercase">
                  ✨ Photo Extracted Successfully ({quickExtractedItem.stockPlatform})
                </span>
              </div>
              <button
                onClick={() => setQuickExtractedItem(null)}
                className="text-slate-400 hover:text-white text-xs"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              {/* Photo Display with Protected Mask */}
              <div className="sm:col-span-4 relative aspect-[4/3] rounded-xl overflow-hidden bg-black/60 border border-white/15 select-none group">
                <img
                  src={quickExtractedItem.imageUrl}
                  alt={quickExtractedItem.title}
                  draggable={false}
                  className="w-full h-full object-cover pointer-events-none select-none group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 select-none pointer-events-none" />
                <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/80 backdrop-blur-md text-[9px] font-mono text-amber-300 border border-white/10">
                  {quickExtractedItem.stockPlatform}
                </div>
                <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-emerald-500/80 backdrop-blur-md text-[9px] font-mono text-white flex items-center gap-1">
                  <Shield className="w-2.5 h-2.5" />
                  <span>Masked</span>
                </div>
              </div>

              {/* Photo Details */}
              <div className="sm:col-span-8 space-y-2.5">
                <div>
                  <h4 className="text-sm font-bold text-white font-display">
                    {quickExtractedItem.title}
                  </h4>
                  <p className="text-xs text-slate-300 line-clamp-2 mt-0.5">
                    {quickExtractedItem.description || 'Stock photo automatically extracted and ready for display.'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-amber-300">
                  <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10">
                    Category: <strong>{quickExtractedItem.category}</strong>
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10">
                    Location: <strong>{quickExtractedItem.location}</strong>
                  </span>
                  <a
                    href={quickExtractedItem.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2 py-0.5 rounded-md bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center gap-1 hover:underline"
                  >
                    <ExternalLink className="w-2.5 h-2.5" />
                    <span>Open Original Stock Page</span>
                  </a>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleAddQuickExtractedToGallery}
                    disabled={saving}
                    className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs font-mono uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition-all disabled:opacity-50"
                  >
                    {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                    <span>Add to Live Gallery in 1-Click</span>
                  </button>

                  <button
                    onClick={() => {
                      setEditingItem({
                        title: quickExtractedItem.title,
                        category: quickExtractedItem.category,
                        cloudinaryUrl: quickExtractedItem.imageUrl,
                        description: quickExtractedItem.description,
                        location: quickExtractedItem.location,
                        tags: quickExtractedItem.tags,
                        externalUrl: quickExtractedItem.externalUrl,
                        stockPlatform: quickExtractedItem.stockPlatform,
                        featured: false,
                        published: true,
                        displayOrder: gallery.length + 1,
                        isProtected: true,
                        watermarkText: '© Unni Bindulal — All Rights Reserved',
                      });
                      setIsNew(true);
                      setQuickExtractedItem(null);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-mono border border-white/15 flex items-center gap-1.5"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Customize Details Before Adding</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => setFilterCategory('All')}
          className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
            filterCategory === 'All' ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-white/5 text-slate-300 hover:bg-white/10'
          }`}
        >
          All ({gallery.length})
        </button>
        {photoCategories.map(cat => (
          <button
            key={cat}
            onClick={() => setFilterCategory(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
              filterCategory === cat ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            {cat} ({gallery.filter(g => g.category === cat).length})
          </button>
        ))}
      </div>

      {/* Photography Masonry Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredList.map((photo) => (
          <div
            key={photo.id}
            className="rounded-2xl overflow-hidden bg-[#111422] border border-white/8 hover:border-white/20 transition-all flex flex-col justify-between group"
          >
            {/* Image Thumbnail with Protection */}
            <div 
              className="relative aspect-square w-full overflow-hidden bg-black/40 select-none"
              onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); }}
              onDragStart={(e) => e.preventDefault()}
            >
              <img
                src={photo.cloudinaryUrl}
                alt={photo.title}
                draggable={false}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 pointer-events-none select-none"
                referrerPolicy="no-referrer"
              />

              {/* Protective Shield Overlay */}
              <div className="absolute inset-0 select-none" />

              <div className="absolute top-2 left-2 flex flex-wrap items-center gap-1 z-10">
                <span className="px-2 py-0.5 rounded text-[9px] font-mono uppercase bg-black/75 backdrop-blur-md text-amber-300 border border-white/10 font-bold">
                  {photo.category}
                </span>

                {photo.featured && (
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-amber-500 text-slate-950 font-bold">
                    ★
                  </span>
                )}

                {photo.externalUrl && (
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-amber-500/80 text-slate-950 font-bold flex items-center gap-0.5">
                    <ShoppingBag className="w-2.5 h-2.5" />
                    <span>{photo.stockPlatform || 'Stock'}</span>
                  </span>
                )}
              </div>

              <div className="absolute top-2 right-2 flex items-center gap-1 z-10">
                <button
                  onClick={() => handleTogglePublished(photo)}
                  className={`p-1 rounded-lg text-[10px] backdrop-blur-md transition-colors ${
                    photo.published ? 'bg-emerald-500/80 text-white' : 'bg-slate-700/80 text-slate-300'
                  }`}
                  title={photo.published ? 'Published (Click to hide)' : 'Hidden'}
                >
                  {photo.published ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                </button>
              </div>
            </div>

            {/* Info and Actions */}
            <div className="p-3.5 space-y-2">
              <div>
                <h4 className="text-xs font-bold text-white font-display truncate">
                  {photo.title}
                </h4>
                
                {photo.externalUrl ? (
                  <a
                    href={photo.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[10px] font-mono text-amber-300 flex items-center gap-1 mt-0.5 hover:underline truncate"
                  >
                    <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                    <span className="truncate">{photo.stockPlatform || 'Stock Link'}</span>
                  </a>
                ) : photo.location ? (
                  <span className="text-[10px] font-mono text-amber-300 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-2.5 h-2.5" />
                    <span>{photo.location}</span>
                  </span>
                ) : null}
              </div>

              <div className="pt-2 border-t border-white/8 flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleToggleFeatured(photo)}
                    className={`p-1.5 rounded-lg text-xs ${
                      photo.featured ? 'text-amber-400 bg-amber-500/10' : 'text-slate-400 bg-white/5'
                    }`}
                    title={photo.featured ? 'Remove featured' : 'Mark featured'}
                  >
                    <Star className={`w-3.5 h-3.5 ${photo.featured ? 'fill-current' : ''}`} />
                  </button>

                  <span className="p-1 rounded text-emerald-400/80 bg-emerald-500/10" title="Anti-download mask enabled">
                    <Shield className="w-3 h-3" />
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleEdit(photo)}
                    className="p-1.5 rounded-lg text-amber-300 hover:bg-amber-500/20 transition-colors"
                    title="Edit details and links"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(photo.id)}
                    className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/20 transition-colors"
                    title="Delete photograph"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

          </div>
        ))}
      </div>

      {/* Edit / Create Single Photo Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            onClick={() => setEditingItem(null)}
            className="fixed inset-0 bg-black/80 backdrop-blur-md -z-10" 
          />

          <div className="relative w-full max-w-2xl bg-[#0e101a] border border-white/12 rounded-3xl p-6 max-h-[90vh] overflow-y-auto shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div>
                <h3 className="text-base font-bold text-white font-display">
                  {isNew ? 'Add Photograph or Stock Photo' : `Edit: ${editingItem.title}`}
                </h3>
                <p className="text-[11px] text-slate-400 font-mono">
                  All images are automatically protected with an anti-theft mask and disable direct downloads.
                </p>
              </div>
              <button
                onClick={() => setEditingItem(null)}
                className="p-1.5 rounded-full bg-white/5 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveItem} className="space-y-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-300 mb-1">
                    Photo Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingItem.title || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                    placeholder="e.g. Sunset at Manama Bay"
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-300 mb-1">
                    Category *
                  </label>
                  <select
                    value={editingItem.category || 'Bahrain'}
                    onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value as PhotoCategory })}
                    className="w-full px-3 py-2 rounded-xl bg-[#141726] border border-white/10 text-white text-xs focus:outline-none focus:border-amber-400/50"
                  >
                    {photoCategories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              {/* Photo Upload / Image URL */}
              <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/8 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-mono uppercase text-amber-300 font-bold flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5" />
                    <span>Image Asset (Cloudinary or Direct URL)</span>
                  </label>
                  <span className="text-[10px] font-mono text-slate-400">Masked on live site</span>
                </div>

                <div className="space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden bg-black/60 border border-amber-500/30 shrink-0 select-none shadow-lg group">
                      {isExtractingModal ? (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-black/80 gap-2 p-2 text-center">
                          <Loader2 className="w-6 h-6 text-amber-400 animate-spin" />
                          <span className="text-[10px] font-mono text-amber-300">Extracting Stock Photo...</span>
                        </div>
                      ) : (
                        <>
                          <img
                            src={editingItem.cloudinaryUrl || 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=600&auto=format&fit=crop&q=80'}
                            alt="Preview"
                            draggable={false}
                            className="w-full h-full object-cover pointer-events-none"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 select-none pointer-events-none" />
                          {editingItem.stockPlatform && (
                            <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/80 backdrop-blur-md text-[8px] font-mono text-amber-300 border border-white/10 font-bold">
                              {editingItem.stockPlatform}
                            </div>
                          )}
                          <div className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-emerald-500/80 backdrop-blur-md text-[8px] font-mono text-white flex items-center gap-0.5">
                            <Shield className="w-2 h-2" />
                            <span>Masked</span>
                          </div>
                        </>
                      )}
                    </div>

                    <div className="flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-mono border border-white/15 cursor-pointer transition-colors">
                          <Upload className="w-3.5 h-3.5 text-amber-400" />
                          <span>{uploading ? 'Uploading...' : 'Upload File'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleSingleImageUpload}
                            className="hidden"
                          />
                        </label>

                        <span className="text-[10px] text-slate-400 font-mono">or paste direct image / preview URL:</span>
                      </div>

                      <input
                        type="url"
                        value={editingItem.cloudinaryUrl || ''}
                        onChange={(e) => setEditingItem({ ...editingItem, cloudinaryUrl: e.target.value })}
                        placeholder="Image Preview URL (Unsplash, Cloudinary, or Auto-Extracted)"
                        className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-amber-400/50"
                      />

                      {editingItem.cloudinaryUrl && (
                        <div className="flex items-center gap-2 text-[10px] font-mono text-emerald-400">
                          <CheckCircle2 className="w-3 h-3 shrink-0" />
                          <span className="truncate">Photo preview active & protected against downloads</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Stock Photo Integration Section (Shutterstock, Adobe Stock, etc.) */}
              <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-mono uppercase text-amber-300 font-bold flex items-center gap-1.5">
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Stock Photo Licensing Link (Shutterstock / Adobe Stock / Getty)</span>
                  </label>
                  <span className="text-[10px] font-mono text-amber-400/80">⚡ Auto-Emulates Photo Preview</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                      Stock Platform
                    </label>
                    <select
                      value={editingItem.stockPlatform || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, stockPlatform: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#141726] border border-white/10 text-white text-xs focus:outline-none focus:border-amber-400/50"
                    >
                      <option value="">None (Personal Portfolio)</option>
                      {stockPlatformsList.map(p => (
                        <option key={p.id} value={p.name}>{p.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[10px] font-mono uppercase text-slate-400">
                        External Stock / Purchase Page URL
                      </label>
                      {editingItem.externalUrl && (
                        <a 
                          href={editingItem.externalUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-amber-400 hover:underline flex items-center gap-0.5 text-[10px]"
                        >
                          <ExternalLink className="w-2.5 h-2.5" />
                          <span>Open Stock Link</span>
                        </a>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="url"
                        value={editingItem.externalUrl || ''}
                        onChange={(e) => handleExternalUrlChange(e.target.value)}
                        placeholder="Paste link e.g. https://www.shutterstock.com/image-photo/..."
                        className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-amber-400/50"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (editingItem.externalUrl) {
                            handleAutoExtractForModal(editingItem.externalUrl);
                          }
                        }}
                        disabled={isExtractingModal || !editingItem.externalUrl}
                        className="px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-mono font-bold flex items-center gap-1.5 shrink-0 disabled:opacity-40"
                        title="Auto-Extract Photo & Details from this link"
                      >
                        {isExtractingModal ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5" />
                        )}
                        <span>{isExtractingModal ? 'Fetching...' : 'Auto-Fetch'}</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Stock Quick-Fill Helpers */}
                <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono text-slate-400 pt-1">
                  <span>Quick Test Links:</span>
                  {stockPlatformsList.slice(0, 3).map(s => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        handleExternalUrlChange(s.sampleUrl);
                      }}
                      className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-amber-300/90 border border-white/5"
                    >
                      {s.name}
                    </button>
                  ))}
                </div>

                <p className="text-[10px] text-slate-400 font-mono">
                  💡 <strong>Automatic Emulation:</strong> When you paste a stock photo link, the system automatically fetches and displays the photo preview in high definition with copyright protection!
                </p>
              </div>

              {/* Anti-Theft Mask & Protection Settings */}
              <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-mono uppercase text-emerald-300 font-bold flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5" />
                    <span>Anti-Download & Watermark Protection</span>
                  </label>
                  <span className="text-[10px] font-mono text-emerald-400">Security Active</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex items-center gap-2 text-xs font-mono text-slate-300 cursor-pointer p-2.5 rounded-xl bg-white/5 border border-white/5">
                    <input
                      type="checkbox"
                      checked={editingItem.isProtected !== false}
                      onChange={(e) => setEditingItem({ ...editingItem, isProtected: e.target.checked })}
                      className="w-4 h-4 rounded text-emerald-500 accent-emerald-500 bg-white/5"
                    />
                    <div>
                      <div className="text-white font-bold">Anti-Download Shield</div>
                      <div className="text-[10px] text-slate-400">Blocks right-click, dragging & raw URL view</div>
                    </div>
                  </label>

                  <div>
                    <input
                      type="text"
                      value={editingItem.watermarkText || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, watermarkText: e.target.value })}
                      placeholder="Optional Watermark (e.g. © Unni Bindulal)"
                      className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-emerald-400/50"
                    />
                  </div>
                </div>
              </div>

              {/* Location & Camera EXIF */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-300 mb-1">
                    Location in Bahrain
                  </label>
                  <input
                    type="text"
                    value={editingItem.location || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, location: e.target.value })}
                    placeholder="e.g. Muharraq Heritage Quarter, Bahrain"
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-300 mb-1">
                    Camera & Lens Information
                  </label>
                  <input
                    type="text"
                    value={editingItem.cameraInfo || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, cameraInfo: e.target.value })}
                    placeholder="e.g. Sony A7 IV + 24-70mm GM II"
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-400/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-300 mb-1">
                  Camera Settings (Aperture, Shutter, ISO)
                </label>
                <input
                  type="text"
                  value={editingItem.settings || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, settings: e.target.value })}
                  placeholder="e.g. f/2.8, 1/500s, ISO 100"
                  className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-amber-400/50"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-300 mb-1">
                  Story / Description
                </label>
                <textarea
                  rows={2}
                  value={editingItem.description || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                  placeholder="Atmosphere, lighting conditions, or client shoot context..."
                  className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-400/50 resize-none"
                />
              </div>

              {/* Toggles */}
              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 text-xs font-mono text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingItem.featured || false}
                    onChange={(e) => setEditingItem({ ...editingItem, featured: e.target.checked })}
                    className="w-4 h-4 rounded text-amber-500 bg-white/5 border-white/10"
                  />
                  <span>Mark as Featured</span>
                </label>

                <label className="flex items-center gap-2 text-xs font-mono text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingItem.published !== false}
                    onChange={(e) => setEditingItem({ ...editingItem, published: e.target.checked })}
                    className="w-4 h-4 rounded text-amber-500 bg-white/5 border-white/10"
                  />
                  <span>Publish Immediately</span>
                </label>
              </div>

              {/* Submit Buttons */}
              <div className="pt-3 border-t border-white/10 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-mono"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs font-mono uppercase shadow-lg shadow-amber-500/20"
                >
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  <span>Save Photograph</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

