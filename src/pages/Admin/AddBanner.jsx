import React, { useState, useEffect } from 'react';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
  query,
  orderBy
} from 'firebase/firestore';
import { db, storage } from '../../firebase';
import {
  DragDropContext,
  Droppable,
  Draggable
} from '@hello-pangea/dnd';

const BannerUpload = () => {
  const [image, setImage] = useState(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    const q = query(collection(db, 'banners'), orderBy('order', 'asc'));
    const querySnapshot = await getDocs(q);
    const items = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    setBanners(items);
  };

  const handleUpload = async () => {
    if (!image || !title) return alert('Title and image are required.');
    setLoading(true);
    try {
      const fileName = `banners/${Date.now()}_${image.name}`;
      const imageRef = ref(storage, fileName);
      await uploadBytes(imageRef, image);
      const url = await getDownloadURL(imageRef);

      await addDoc(collection(db, 'banners'), {
        title,
        category,
        imageUrl: url,
        imagePath: fileName,
        order: banners.length,
        createdAt: new Date()
      });

      resetForm();
      fetchBanners();
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!title) return alert('Title is required.');
    setLoading(true);
    try {
      const updateData = { title, category };

      if (image) {
        const fileName = `banners/${Date.now()}_${image.name}`;
        const imageRef = ref(storage, fileName);
        await uploadBytes(imageRef, image);
        const url = await getDownloadURL(imageRef);
        updateData.imageUrl = url;
        updateData.imagePath = fileName;
      }

      await updateDoc(doc(db, 'banners', editId), updateData);

      resetForm();
      fetchBanners();
    } catch (error) {
      console.error('Update failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (banner) => {
    setTitle(banner.title);
    setCategory(banner.category || '');
    setEditId(banner.id);
    setIsEditing(true);
  };

  const handleDelete = async (id, imagePath) => {
    if (!window.confirm('Delete this banner?')) return;
    try {
      await deleteDoc(doc(db, 'banners', id));
      await deleteObject(ref(storage, imagePath));
      fetchBanners();
    } catch (error) {
      console.error('Delete failed:', error);
    }
  };

  const handleDragEnd = async result => {
    if (!result.destination) return;
    const reordered = Array.from(banners);
    const [moved] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, moved);
    setBanners(reordered);

    await Promise.all(
      reordered.map((banner, index) =>
        updateDoc(doc(db, 'banners', banner.id), { order: index })
      )
    );
  };

  const resetForm = () => {
    setTitle('');
    setCategory('');
    setImage(null);
    setIsEditing(false);
    setEditId(null);
  };

  return (
    <div className="p-4 max-w-xl mx-auto">
      <h2 className="text-xl font-bold mb-4">
        {isEditing ? 'Edit Banner' : 'Upload Banner'}
      </h2>

      <input
        type="text"
        placeholder="Banner Title"
        value={title}
        onChange={e => setTitle(e.target.value)}
        className="border p-2 w-full mb-2"
      />

      <input
        type="text"
        placeholder="Category (optional)"
        value={category}
        onChange={e => setCategory(e.target.value)}
        className="border p-2 w-full mb-2"
      />

      <input
        type="file"
        onChange={e => setImage(e.target.files[0])}
        className="mb-2"
      />

      <div className="flex space-x-2">
        <button
          onClick={isEditing ? handleUpdate : handleUpload}
          className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
          disabled={loading}
        >
          {loading
            ? isEditing ? 'Updating...' : 'Uploading...'
            : isEditing ? 'Update Banner' : 'Upload Banner'}
        </button>
        {isEditing && (
          <button
            onClick={resetForm}
            className="bg-gray-400 text-white px-4 py-2 rounded"
          >
            Cancel
          </button>
        )}
      </div>

      <div className="mt-6">
        <h3 className="text-lg font-semibold mb-2">Reorder Banners</h3>

        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="banners">
            {provided => (
              <div {...provided.droppableProps} ref={provided.innerRef}>
                {banners.map((banner, index) => (
                  <Draggable key={banner.id} draggableId={banner.id} index={index}>
                    {provided => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        className="mb-4 border p-3 rounded shadow-sm bg-white"
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-bold">{banner.title}</p>
                            {banner.category && (
                              <p className="text-sm text-gray-600">
                                Category: {banner.category}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => handleEdit(banner)}
                              className="text-blue-500 hover:underline"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(banner.id, banner.imagePath)}
                              className="text-red-500 hover:underline"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                        <img
                          src={banner.imageUrl}
                          alt={banner.title}
                          className="w-full mt-2 rounded-md"
                        />
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      </div>
    </div>
  );
};

export default BannerUpload;
