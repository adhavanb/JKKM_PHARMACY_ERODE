import React, { useState, useEffect, useMemo } from 'react';
import { 
  ArrowLeft, Save, Loader2, GripVertical, Trash2, Plus, 
  Type, Image as ImageIcon, Layout, Settings2, 
  Columns, Grid, HelpCircle, Megaphone, Hash, Upload
} from 'lucide-react';
import { 
  DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors 
} from '@dnd-kit/core';
import { 
  arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable 
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import FloatingRichText from './FloatingRichText';

// --- Sortable Item Component ---
function SortableBlock({ id, block, index, updateBlock, removeBlock, setActiveBlock, isActive }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      className={`bg-white border rounded-xl shadow-sm mb-4 overflow-hidden transition-all ${isActive ? 'border-primary ring-2 ring-primary/20' : 'border-slate-200'}`}
    >
      <div className="bg-slate-50 border-b border-slate-100 p-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div {...attributes} {...listeners} className="cursor-grab p-1 text-slate-400 hover:text-slate-600 active:cursor-grabbing">
            <GripVertical className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">{block.type} BLOCK</span>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => setActiveBlock(index)} className="p-1.5 text-slate-400 hover:text-primary rounded-md">
            <Settings2 className="w-4 h-4" />
          </button>
          <button onClick={() => removeBlock(index)} className="p-1.5 text-slate-400 hover:text-rose-500 rounded-md">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      {/* Block Preview in Canvas */}
      <div className="p-4 cursor-pointer" onClick={() => setActiveBlock(index)}>
        {block.type === 'hero' && (
          <div className="text-center p-8 bg-slate-100 rounded-lg border border-slate-200">
            <h1 className="text-2xl font-bold">{block.data.title || 'Hero Title'}</h1>
            <p className="text-slate-500 mt-2">{block.data.subtitle || 'Hero Subtitle'}</p>
          </div>
        )}
        {block.type === 'text' && (
          <div className="prose prose-sm max-w-none">
            <h2 className="text-xl font-semibold mb-2">{block.data.heading || 'Text Heading'}</h2>
            <p className="text-slate-600">{block.data.content || 'Start typing your paragraph here...'}</p>
          </div>
        )}
        {block.type === 'image' && (
          <div className="flex items-center justify-center p-8 bg-slate-50 rounded-lg border border-slate-200">
            {block.data.url ? (
              <img src={block.data.url} alt={block.data.alt} className="max-h-48 object-contain rounded" />
            ) : (
              <div className="text-center text-slate-400">
                <ImageIcon className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No Image Selected</p>
              </div>
            )}
          </div>
        )}
        {block.type === 'split' && (
          <div className="flex gap-4 p-4 bg-slate-50 rounded-lg border border-slate-200 items-center">
            {block.data.imagePosition === 'left' && (
              <div className="flex-1 h-32 bg-slate-200 rounded flex items-center justify-center text-slate-400">Image</div>
            )}
            <div className="flex-1">
              <h2 className="text-lg font-bold mb-2">{block.data.heading || 'Split Heading'}</h2>
              <p className="text-xs text-slate-500 line-clamp-3">{block.data.content || 'Content goes here...'}</p>
            </div>
            {block.data.imagePosition === 'right' && (
              <div className="flex-1 h-32 bg-slate-200 rounded flex items-center justify-center text-slate-400">Image</div>
            )}
          </div>
        )}
        {block.type === 'grid' && (
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
            <h2 className="text-lg font-bold text-center mb-4">{block.data.heading || 'Grid Heading'}</h2>
            <div className="grid grid-cols-3 gap-2">
              {block.data.cards?.slice(0, 3).map((card, i) => (
                <div key={i} className="bg-white p-2 border rounded shadow-sm text-center">
                  <p className="font-bold text-xs">{card.title || 'Card Title'}</p>
                  <p className="text-[10px] text-slate-500 line-clamp-2">{card.description}</p>
                </div>
              ))}
              {block.data.cards?.length > 3 && (
                <div className="flex items-center justify-center text-xs text-slate-400">+{block.data.cards.length - 3} more</div>
              )}
            </div>
          </div>
        )}
        {block.type === 'stats' && (
          <div className="flex justify-around p-6 bg-slate-100 rounded-lg border border-slate-200">
            {block.data.stats?.map((stat, i) => (
              <div key={i} className="text-center">
                <div className="text-2xl font-bold text-primary">{stat.number || '0'}</div>
                <div className="text-xs text-slate-500 uppercase">{stat.label || 'Label'}</div>
              </div>
            ))}
          </div>
        )}
        {block.type === 'faq' && (
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
            <h2 className="text-lg font-bold mb-4">{block.data.heading || 'FAQ'}</h2>
            <div className="space-y-2">
              {block.data.faqs?.slice(0, 2).map((faq, i) => (
                <div key={i} className="border bg-white rounded p-2 text-sm flex justify-between">
                  <span>{faq.question || 'Question?'}</span>
                  <Plus className="w-4 h-4 text-slate-400" />
                </div>
              ))}
            </div>
          </div>
        )}
        {block.type === 'cta' && (
          <div className="p-8 bg-primary rounded-lg text-center text-white">
            <h2 className="text-2xl font-bold mb-2">{block.data.heading || 'Call to Action'}</h2>
            <button className="bg-white text-primary px-4 py-2 rounded-full text-sm font-bold mt-2">
              {block.data.buttonText || 'Click Here'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// --- Main Editor Component ---
export default function PageEditor({ pageId, onClose, onToast }) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  
  // Page Meta
  const [title, setTitle] = useState(pageId ? '' : 'Untitled Page');
  const [slug, setSlug] = useState(pageId ? '' : '/untitled-page');
  const [status, setStatus] = useState('draft');
  
  // Blocks
  const [blocks, setBlocks] = useState([]);
  const [activeBlock, setActiveBlock] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    if (pageId) {
      setLoading(true);
      fetch(`/api/pages.php?id=${pageId}`)
        .then(res => res.json())
        .then(data => {
          if (data.status === 'success') {
            const page = data.data; // Server now returns the specific page object
            if (page) {
              setTitle(page.title);
              setSlug(page.slug);
              setStatus(page.status);
              try {
                setBlocks(page.blocks_json ? JSON.parse(page.blocks_json) : []);
              } catch(e) {
                setBlocks([]);
              }
            }
          }
          setLoading(false);
        });
    }
  }, [pageId]);

  const savePage = () => {
    const finalTitle = title.trim() || 'Untitled Page';
    const finalSlug = slug.trim() || '/untitled-page';

    setSaving(true);
    fetch('/api/pages.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: pageId,
        title: finalTitle,
        slug: finalSlug,
        status,
        blocks_json: blocks
      })
    })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          if (onToast) onToast('Page saved successfully!', 'success');
          if (!pageId) onClose();
        } else {
          if (onToast) onToast(data.message || 'Failed to save page', 'error');
        }
        setSaving(false);
      })
      .catch(err => {
        console.error(err);
        if (onToast) onToast('Error connecting to server', 'error');
        setSaving(false);
      });
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      setBlocks((items) => {
        const oldIndex = items.findIndex(i => i.id === active.id);
        const newIndex = items.findIndex(i => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
      if (activeBlock !== null) setActiveBlock(null);
    }
  };

  const addBlock = (type) => {
    const newBlock = {
      id: `block_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      data: {}
    };
    
    if (type === 'hero') newBlock.data = { title: 'New Hero Section', subtitle: 'Catchy subtitle goes here' };
    if (type === 'text') newBlock.data = { heading: 'Section Title', content: 'Lorem ipsum dolor sit amet.' };
    if (type === 'image') newBlock.data = { url: '', alt: '' };
    if (type === 'split') newBlock.data = { heading: 'About Us', content: 'Some text here', imageUrl: '', imagePosition: 'left' };
    if (type === 'grid') newBlock.data = { heading: 'Our Features', cards: [{ title: 'Feature 1', description: 'Desc 1', icon: 'Star' }] };
    if (type === 'stats') newBlock.data = { stats: [{ number: '100', label: 'Students' }, { number: '50', label: 'Awards' }] };
    if (type === 'faq') newBlock.data = { heading: 'Frequently Asked Questions', faqs: [{ question: 'What is this?', answer: 'This is an answer.' }] };
    if (type === 'cta') newBlock.data = { heading: 'Ready to join us?', buttonText: 'Apply Now', buttonLink: '/admission-hub' };
    
    setBlocks([...blocks, newBlock]);
    setActiveBlock(blocks.length);
  };

  const updateActiveBlock = (field, value) => {
    if (activeBlock === null) return;
    const updated = [...blocks];
    updated[activeBlock].data[field] = value;
    setBlocks(updated);
  };

  const removeBlock = (index) => {
    const updated = [...blocks];
    updated.splice(index, 1);
    setBlocks(updated);
    setActiveBlock(null); // Always reset to avoid index out of bounds
  };

  if (loading) {
    return <div className="flex-1 flex items-center justify-center p-8"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="fixed inset-0 z-[100] bg-slate-100 flex flex-col">
      {/* Top Bar */}
      <div className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-6 shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </button>
          <div className="flex flex-col">
            <input type="text"
              value={title} 
              onChange={e => setTitle(e.target.value)} 
              placeholder="Page Title"
              className="text-lg font-bold text-slate-800 bg-transparent outline-none placeholder-slate-300"
            />
            <div className="flex items-center gap-1 text-xs text-slate-400 mt-1">
              <span className="font-mono">Path:</span>
              <input type="text"
                value={slug}
                onChange={e => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-/]/g, '-'))}
                placeholder="/custom/path-name"
                className="bg-transparent outline-none hover:bg-slate-50 min-w-[200px] border-b border-transparent focus:border-slate-300 transition-colors"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <select 
            value={status} 
            onChange={e => setStatus(e.target.value)}
            className="text-sm font-semibold border-none bg-slate-100 rounded-lg px-3 py-1.5 outline-none cursor-pointer"
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
          <button 
            onClick={savePage}
            disabled={saving}
            className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-5 py-2 rounded-xl font-semibold transition-colors disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Page
          </button>
        </div>
      </div>

      {/* Main Builder Area */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Sidebar: Components */}
        <div className="w-64 bg-white border-r border-slate-200 p-4 overflow-y-auto shrink-0 flex flex-col gap-1" data-lenis-prevent="true">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Basic Blocks</h3>
          <SidebarButton icon={Layout} label="Hero Section" onClick={() => addBlock('hero')} />
          <SidebarButton icon={Type} label="Rich Text" onClick={() => addBlock('text')} />
          <SidebarButton icon={ImageIcon} label="Image Block" onClick={() => addBlock('image')} />
          
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-4 mb-2">Premium Layouts</h3>
          <SidebarButton icon={Columns} label="Image & Text Split" onClick={() => addBlock('split')} />
          <SidebarButton icon={Grid} label="Feature Cards Grid" onClick={() => addBlock('grid')} />
          <SidebarButton icon={Hash} label="Stats & Counters" onClick={() => addBlock('stats')} />
          <SidebarButton icon={HelpCircle} label="FAQ Accordion" onClick={() => addBlock('faq')} />
          <SidebarButton icon={Megaphone} label="Call to Action Banner" onClick={() => addBlock('cta')} />
        </div>

        {/* Center Canvas */}
        <div className="flex-1 overflow-y-auto p-8 relative" data-lenis-prevent="true">
          <div className="max-w-4xl mx-auto min-h-[50vh]">
            {blocks.length === 0 ? (
              <div className="h-64 border-2 border-dashed border-slate-300 rounded-3xl flex flex-col items-center justify-center text-slate-400">
                <Plus className="w-12 h-12 mb-2 opacity-50" />
                <p>Click a block on the left to add it to the canvas.</p>
              </div>
            ) : (
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={blocks.map(b => b.id)} strategy={verticalListSortingStrategy}>
                  {blocks.map((block, index) => (
                    <SortableBlock 
                      key={block.id} 
                      id={block.id} 
                      block={block} 
                      index={index}
                      removeBlock={removeBlock}
                      setActiveBlock={setActiveBlock}
                      isActive={activeBlock === index}
                    />
                  ))}
                </SortableContext>
              </DndContext>
            )}
          </div>
        </div>

        {/* Right Sidebar: Properties Panel */}
        <div className="w-80 bg-white border-l border-slate-200 overflow-y-auto shrink-0 flex flex-col pb-20" data-lenis-prevent="true">
          <div className="p-4 border-b border-slate-100 bg-slate-50 sticky top-0 z-10">
            <h3 className="text-sm font-bold text-slate-800">Properties</h3>
          </div>
          
          <div className="p-4">
            {activeBlock === null || !blocks[activeBlock] ? (
              <div className="text-center text-slate-400 mt-10">
                <Settings2 className="w-12 h-12 mx-auto mb-2 opacity-20" />
                <p className="text-sm">Select a block on the canvas<br/>to edit its properties.</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold bg-slate-100 px-2 py-1 rounded text-slate-600 uppercase tracking-wider">
                    {blocks[activeBlock].type} Block
                  </span>
                </div>

                {/* --- Property Forms for each block type --- */}
                {blocks[activeBlock].type === 'hero' && (
                  <>
                    <TextInput label="Heading" value={blocks[activeBlock].data.title} onChange={v => updateActiveBlock('title', v)} />
                    <TextAreaInput label="Subtitle" value={blocks[activeBlock].data.subtitle} onChange={v => updateActiveBlock('subtitle', v)} />
                  </>
                )}

                {blocks[activeBlock].type === 'text' && (
                  <>
                    <TextInput label="Section Title" value={blocks[activeBlock].data.heading} onChange={v => updateActiveBlock('heading', v)} />
                    <TextAreaInput label="Paragraph Content" value={blocks[activeBlock].data.content} onChange={v => updateActiveBlock('content', v)} rows={8} />
                  </>
                )}

                {blocks[activeBlock].type === 'image' && (
                  <>
                    <ImageUploadInput label="Image URL" value={blocks[activeBlock].data.url} onChange={v => updateActiveBlock('url', v)} onToast={onToast} />
                    <TextInput label="Alt Text" value={blocks[activeBlock].data.alt} onChange={v => updateActiveBlock('alt', v)} />
                  </>
                )}

                {blocks[activeBlock].type === 'split' && (
                  <>
                    <TextInput label="Heading" value={blocks[activeBlock].data.heading} onChange={v => updateActiveBlock('heading', v)} />
                    <TextAreaInput label="Text Content" value={blocks[activeBlock].data.content} onChange={v => updateActiveBlock('content', v)} rows={5} />
                    <ImageUploadInput label="Image" value={blocks[activeBlock].data.imageUrl} onChange={v => updateActiveBlock('imageUrl', v)} onToast={onToast} />
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500">Image Position</label>
                      <select 
                        value={blocks[activeBlock].data.imagePosition} 
                        onChange={e => updateActiveBlock('imagePosition', e.target.value)}
                        className="w-full p-2 border border-slate-200 rounded-lg text-sm outline-none bg-white"
                      >
                        <option value="left">Left</option>
                        <option value="right">Right</option>
                      </select>
                    </div>
                  </>
                )}

                {blocks[activeBlock].type === 'grid' && (
                  <>
                    <TextInput label="Section Heading" value={blocks[activeBlock].data.heading} onChange={v => updateActiveBlock('heading', v)} />
                    <div className="space-y-2 mt-4">
                      <label className="text-xs font-semibold text-slate-500 flex justify-between items-center">
                        Cards
                        <button 
                          onClick={() => {
                            const newCards = [...(blocks[activeBlock].data.cards || []), { title: 'New Card', description: 'Desc' }];
                            updateActiveBlock('cards', newCards);
                          }}
                          className="text-primary flex items-center hover:underline"
                        >
                          <Plus className="w-3 h-3 mr-1" /> Add
                        </button>
                      </label>
                      {blocks[activeBlock].data.cards?.map((card, i) => (
                        <div key={i} className="border border-slate-200 rounded-lg p-3 bg-slate-50 relative space-y-2">
                          <button 
                            onClick={() => {
                              const newCards = [...blocks[activeBlock].data.cards];
                              newCards.splice(i, 1);
                              updateActiveBlock('cards', newCards);
                            }}
                            className="absolute top-2 right-2 text-rose-500 hover:text-rose-700"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                          <input type="text" value={card.title} onChange={e => {
                            const newCards = [...blocks[activeBlock].data.cards];
                            newCards[i].title = e.target.value;
                            updateActiveBlock('cards', newCards);
                          }} className="w-full text-sm font-bold bg-transparent outline-none" placeholder="Card Title" />
                          <textarea value={card.description} onChange={e => {
                            const newCards = [...blocks[activeBlock].data.cards];
                            newCards[i].description = e.target.value;
                            updateActiveBlock('cards', newCards);
                          }} className="w-full text-xs bg-transparent outline-none resize-none" placeholder="Description" rows={2} />
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {blocks[activeBlock].type === 'stats' && (
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-500 flex justify-between items-center">
                      Counters
                      <button 
                        onClick={() => {
                          const newStats = [...(blocks[activeBlock].data.stats || []), { number: '100', label: 'New Stat' }];
                          updateActiveBlock('stats', newStats);
                        }}
                        className="text-primary flex items-center hover:underline"
                      >
                        <Plus className="w-3 h-3 mr-1" /> Add
                      </button>
                    </label>
                    {blocks[activeBlock].data.stats?.map((stat, i) => (
                      <div key={i} className="border border-slate-200 rounded-lg p-2 bg-slate-50 flex gap-2 relative pr-8">
                        <button 
                          onClick={() => {
                            const newStats = [...blocks[activeBlock].data.stats];
                            newStats.splice(i, 1);
                            updateActiveBlock('stats', newStats);
                          }}
                          className="absolute top-2.5 right-2 text-rose-500 hover:text-rose-700"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                        <input type="text" value={stat.number} onChange={e => {
                          const newStats = [...blocks[activeBlock].data.stats];
                          newStats[i].number = e.target.value;
                          updateActiveBlock('stats', newStats);
                        }} className="w-1/3 text-sm font-bold bg-white border border-slate-200 rounded p-1 outline-none" placeholder="No." />
                        <input type="text" value={stat.label} onChange={e => {
                          const newStats = [...blocks[activeBlock].data.stats];
                          newStats[i].label = e.target.value;
                          updateActiveBlock('stats', newStats);
                        }} className="flex-1 text-sm bg-white border border-slate-200 rounded p-1 outline-none" placeholder="Label" />
                      </div>
                    ))}
                  </div>
                )}

                {blocks[activeBlock].type === 'faq' && (
                  <>
                    <TextInput label="Section Heading" value={blocks[activeBlock].data.heading} onChange={v => updateActiveBlock('heading', v)} />
                    <div className="space-y-2 mt-4">
                      <label className="text-xs font-semibold text-slate-500 flex justify-between items-center">
                        Questions
                        <button 
                          onClick={() => {
                            const newFaqs = [...(blocks[activeBlock].data.faqs || []), { question: 'Question?', answer: 'Answer.' }];
                            updateActiveBlock('faqs', newFaqs);
                          }}
                          className="text-primary flex items-center hover:underline"
                        >
                          <Plus className="w-3 h-3 mr-1" /> Add
                        </button>
                      </label>
                      {blocks[activeBlock].data.faqs?.map((faq, i) => (
                        <div key={i} className="border border-slate-200 rounded-lg p-3 bg-slate-50 relative space-y-2">
                          <button 
                            onClick={() => {
                              const newFaqs = [...blocks[activeBlock].data.faqs];
                              newFaqs.splice(i, 1);
                              updateActiveBlock('faqs', newFaqs);
                            }}
                            className="absolute top-2 right-2 text-rose-500 hover:text-rose-700"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                          <input type="text" value={faq.question} onChange={e => {
                            const newFaqs = [...blocks[activeBlock].data.faqs];
                            newFaqs[i].question = e.target.value;
                            updateActiveBlock('faqs', newFaqs);
                          }} className="w-full text-sm font-bold bg-transparent outline-none pr-6" placeholder="Question" />
                          <textarea value={faq.answer} onChange={e => {
                            const newFaqs = [...blocks[activeBlock].data.faqs];
                            newFaqs[i].answer = e.target.value;
                            updateActiveBlock('faqs', newFaqs);
                          }} className="w-full text-sm bg-transparent outline-none resize-none" placeholder="Answer" rows={3} />
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {blocks[activeBlock].type === 'cta' && (
                  <>
                    <TextInput label="Heading" value={blocks[activeBlock].data.heading} onChange={v => updateActiveBlock('heading', v)} />
                    <TextInput label="Button Text" value={blocks[activeBlock].data.buttonText} onChange={v => updateActiveBlock('buttonText', v)} />
                    <TextInput label="Button Link" value={blocks[activeBlock].data.buttonLink} onChange={v => updateActiveBlock('buttonLink', v)} />
                  </>
                )}

              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

// UI Helpers
const SidebarButton = ({ icon: Icon, label, onClick }) => (
  <button 
    onClick={onClick} 
    className="flex items-center gap-3 p-2.5 text-sm font-medium text-slate-700 hover:bg-primary/5 hover:text-primary rounded-xl border border-transparent hover:border-primary/20 transition-all text-left"
  >
    <Icon className="w-4 h-4" /> {label}
  </button>
);

const TextInput = ({ label, value, onChange, placeholder }) => (
  <div className="space-y-1 mb-3">
    <label className="text-xs font-semibold text-slate-500">{label}</label>
    <input 
      type="text"
      value={value || ''} 
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full p-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-primary"
    />
  </div>
);

const TextAreaInput = ({ label, value, onChange, rows = 3 }) => (
  <div className="space-y-1 mb-3">
    <label className="text-xs font-semibold text-slate-500">{label}</label>
    <textarea 
      value={value || ''} 
      onChange={e => onChange(e.target.value)}
      className="w-full p-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-primary resize-none"
      rows={rows}
    />
  </div>
);

const ImageUploadInput = ({ label, value, onChange, onToast }) => {
  const [uploading, setUploading] = useState(false);

  const handleUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    setUploading(true);
    fetch('/api/upload_image.php', {
      method: 'POST',
      body: formData
    })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          onChange(data.url);
          if (onToast) onToast('Image uploaded successfully', 'success');
        } else {
          if (onToast) onToast(data.message || 'Upload failed', 'error');
        }
        setUploading(false);
      })
      .catch(err => {
        console.error(err);
        if (onToast) onToast('Upload error', 'error');
        setUploading(false);
      });
  };

  return (
    <div className="space-y-1 mb-3">
      <label className="text-xs font-semibold text-slate-500">{label}</label>
      <div className="flex gap-2">
        <input type="text"
          value={value || ''} 
          onChange={e => onChange(e.target.value)}
          placeholder="https://... or /uploads/..."
          className="flex-1 p-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-primary"
        />
        <label className={`flex items-center justify-center bg-primary hover:bg-primary/90 text-white px-3 rounded-lg cursor-pointer transition-colors ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
        </label>
      </div>
      {value && (
        <div className="mt-2 bg-slate-50 border border-slate-200 rounded-lg p-2 flex justify-center">
          <img src={value} alt="Preview" className="max-h-24 object-contain rounded" />
        </div>
      )}
    </div>
  );
};
