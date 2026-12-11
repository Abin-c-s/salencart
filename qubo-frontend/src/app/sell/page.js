
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Upload } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SellHeader from '@/components/SellHeader';
import ProductInfoFields from '@/components/ProductInfoFields';
import CategorySpecsFields from '@/components/CategorySpecsFields';
import PricingFields from '@/components/PricingFields';
import ImageUploader from '@/components/ImageUploader';
import API from '@/lib/api';

export default function SellPage() {
    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [specs, setSpecs] = useState({});
    const [form, setForm] = useState({
        title: '',
        description: '',
        categoryId: '',
        price: '',
        condition: '',
        isNegotiable: true,
        state: '',
        city: '',
        locality: '',
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        if (name === 'categoryId') setSpecs({});
    };

    const handleSpecChange = (key, value) => {
        setSpecs((prev) => ({ ...prev, [key]: value }));
    };

    const handleImagesAdd = (newImages) => {
        setImages((prev) => [...prev, ...newImages]);
    };

    const handleImageRemove = (index) => {
        URL.revokeObjectURL(images[index].preview);
        setImages((prev) => prev.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (images.length === 0) {
            alert('Please upload at least one photo of your item.');
            return;
        }

        const token = localStorage.getItem('token');

        if (!token) {
            alert('Please login before publishing an ad.');
            return;
        }

        try {
            setLoading(true);

            const formData = new FormData();

            formData.append('title', form.title.trim());
            formData.append('description', form.description.trim());
            formData.append('categoryId', form.categoryId);
            formData.append('price', form.price);
            formData.append('condition', form.condition);
            formData.append('isNegotiable', String(form.isNegotiable));
            formData.append('state', form.state.trim());
            formData.append('city', form.city.trim());
            formData.append('locality', form.locality.trim());

            const filledSpecs = Object.fromEntries(
                Object.entries(specs).filter(([, v]) => String(v || '').trim() !== '')
            );
            if (Object.keys(filledSpecs).length > 0) {
                formData.append('specs', JSON.stringify(filledSpecs));
            }

            images.forEach((image) => {
                formData.append('images', image.file);
            });

            const response = await API.post('/api/listings', formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data',
                },
            });

            if (response.data.success) {
                alert('Your ad has been published successfully!');

                images.forEach((image) => {
                    URL.revokeObjectURL(image.preview);
                });

                setImages([]);
                setSpecs({});

                setForm({
                    title: '',
                    description: '',
                    categoryId: '',
                    price: '',
                    condition: '',
                    isNegotiable: true,
                    state: '',
                    city: '',
                    locality: '',
                });
            }
        } catch (error) {
            console.error('Publish listing error:', error);

            alert(
                error.response?.data?.message ||
                'Failed to publish your ad. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className='sell-page'>
            <Navbar />

            <div className='container'>
                <div className='sell-container'>
                    <SellHeader />

                    <form onSubmit={handleSubmit} className='sell-form'>
                        <ProductInfoFields
                            form={form}
                            onChange={handleChange}
                        />

                        <CategorySpecsFields
                            categoryId={form.categoryId}
                            specs={specs}
                            onSpecChange={handleSpecChange}
                        />

                        <PricingFields
                            form={form}
                            onChange={handleChange}
                        />

                        <section className='form-card'>
                            <h2 className='form-card-title'>Product Photos</h2>

                            <ImageUploader
                                images={images}
                                onImagesAdd={handleImagesAdd}
                                onImageRemove={handleImageRemove}
                            />
                        </section>

                        <div className='form-actions'>
                            <button
                                type='submit'
                                className='btn-primary btn-publish'
                                disabled={loading}
                            >
                                <Upload size={18} />
                                <span>
                                    {loading ? 'Publishing...' : 'Publish Ad'}
                                </span>
                            </button>

                            <Link href='/' className='btn-cancel-link'>
                                Cancel
                            </Link>
                        </div>
                    </form>
                </div>
            </div>

            <Footer />
        </main>
    );
}
