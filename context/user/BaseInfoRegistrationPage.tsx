import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

interface BaseInfoData {
    personnel_name: string;
    base_name: string;
    signature: string;
    timestamp: string;
}

const BaseInfoRegistrationPage: React.FC = () => {
    const { user, personnel, bases } = useAuth();
    const [formData, setFormData] = useState({
        personnel_id: '',
        base_id: '',
    });
    const [signature, setSignature] = useState<string>('');
    const [isDrawing, setIsDrawing] = useState(false);
    const [savedBaseInfo, setSavedBaseInfo] = useState<BaseInfoData | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [loading, setLoading] = useState(false);

    // Load saved base info on component mount
    useEffect(() => {
        if (user?.base_id) {
            const savedInfo = localStorage.getItem(`base-info-${user.base_id}`);
            if (savedInfo) {
                try {
                    const parsed = JSON.parse(savedInfo);
                    setSavedBaseInfo(parsed);
                    setSignature(parsed.signature || '');
                    setFormData({
                        personnel_id: personnel.find(p => p.name === parsed.personnel_name)?.id || '',
                        base_id: bases.find(b => b.name === parsed.base_name)?.id || user.base_id
                    });
                } catch (error) {
                    console.error('Error loading saved base info:', error);
                }
            }
        }
    }, [user, personnel, bases]);

    // Canvas drawing functions
    const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
        if (!canvasRef.current) return;
        setIsDrawing(true);
        
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        const ctx = canvas.getContext('2d');
        
        if (ctx) {
            ctx.beginPath();
            const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
            const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
            ctx.moveTo(clientX - rect.left, clientY - rect.top);
        }
    };

    const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
        if (!isDrawing || !canvasRef.current) return;
        
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        const ctx = canvas.getContext('2d');
        
        if (ctx) {
            const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
            const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
            ctx.lineTo(clientX - rect.left, clientY - rect.top);
            ctx.stroke();
        }
    };

    const stopDrawing = () => {
        if (!canvasRef.current) return;
        setIsDrawing(false);
        
        // Save signature as base64
        const canvas = canvasRef.current;
        const dataURL = canvas.toDataURL();
        setSignature(dataURL);
    };

    const clearSignature = () => {
        if (!canvasRef.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
        setSignature('');
    };

    // Initialize canvas
    useEffect(() => {
        if (canvasRef.current) {
            const canvas = canvasRef.current;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.strokeStyle = '#000000';
                ctx.lineWidth = 2;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
            }
            
            // Load existing signature if available
            if (signature && signature !== '') {
                const img = new Image();
                img.onload = () => {
                    ctx?.drawImage(img, 0, 0);
                };
                img.src = signature;
            }
        }
    }, [signature]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!formData.personnel_id || !formData.base_id || !signature) {
            alert('لطفاً تمام فیلدها را تکمیل کرده و امضا را انجام دهید.');
            return;
        }

        const selectedPersonnel = personnel.find(p => p.id === formData.personnel_id);
        const selectedBase = bases.find(b => b.id === formData.base_id);

        if (!selectedPersonnel || !selectedBase) {
            alert('خطا در یافتن اطلاعات انتخاب شده.');
            return;
        }

        setLoading(true);

        const baseInfo: BaseInfoData = {
            personnel_name: selectedPersonnel.name,
            base_name: selectedBase.name,
            signature: signature,
            timestamp: new Date().toLocaleString('fa-IR')
        };

        // Save to localStorage (in production, this would be saved to database)
        localStorage.setItem(`base-info-${formData.base_id}`, JSON.stringify(baseInfo));
        
        setSavedBaseInfo(baseInfo);
        setIsEditing(false);
        setLoading(false);
        
        alert('اطلاعات پایگاه با موفقیت ثبت و ذخیره شد.');
    };

    const handleEdit = () => {
        setIsEditing(true);
    };

    // If already saved and not editing, show the saved information
    if (savedBaseInfo && !isEditing) {
        return (
            <div className="space-y-6">
                <header>
                    <h1 className="text-2xl font-bold text-gray-800">اطلاعات پایگاه</h1>
                    <p className="text-sm text-gray-500 mt-1">اطلاعات ثبت شده پایگاه و سرپرست</p>
                </header>

                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">اطلاعات ثبت شده</h3>
                            <div className="space-y-3">
                                <div>
                                    <label className="block text-sm font-medium text-gray-600">نام سرپرست:</label>
                                    <p className="text-lg font-semibold text-gray-800">{savedBaseInfo.personnel_name}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-600">نام پایگاه:</label>
                                    <p className="text-lg font-semibold text-gray-800">{savedBaseInfo.base_name}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-600">تاریخ و زمان ثبت:</label>
                                    <p className="text-sm text-gray-700">{savedBaseInfo.timestamp}</p>
                                </div>
                            </div>
                        </div>
                        
                        <div>
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">امضای ثبت شده</h3>
                            <div className="border-2 border-gray-300 rounded-lg p-4 bg-gray-50">
                                {savedBaseInfo.signature ? (
                                    <img 
                                        src={savedBaseInfo.signature} 
                                        alt="امضای سرپرست" 
                                        className="max-w-full h-auto"
                                    />
                                ) : (
                                    <p className="text-gray-500 text-center">امضایی ثبت نشده</p>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end mt-6 pt-4 border-t">
                        <button
                            onClick={handleEdit}
                            className="bg-amber-500 text-white font-semibold py-2 px-6 rounded-lg hover:bg-amber-600 transition-colors"
                        >
                            ویرایش اطلاعات
                        </button>
                    </div>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                    <h4 className="font-semibold text-blue-800 mb-2">توضیحات:</h4>
                    <p className="text-sm text-blue-700">
                        این اطلاعات برای تمام عملیات ثبت آمار کارکرد این پایگاه به کار خواهد رفت. 
                        در صورت تغییر سرپرست، می‌توانید اطلاعات را ویرایش کنید.
                    </p>
                </div>
            </div>
        );
    }

    // Registration/Edit form
    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-2xl font-bold text-gray-800">
                    {savedBaseInfo ? 'ویرایش اطلاعات پایگاه' : 'ثبت اطلاعات پایگاه'}
                </h1>
                <p className="text-sm text-gray-500 mt-1">
                    {savedBaseInfo 
                        ? 'اطلاعات پایگاه و امضای سرپرست را ویرایش کنید' 
                        : 'نام سرپرست، پایگاه و امضا را ثبت کنید'
                    }
                </p>
            </header>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-900 mb-2">
                                انتخاب نام سرپرست
                            </label>
                            <select 
                                value={formData.personnel_id}
                                onChange={(e) => setFormData(prev => ({ ...prev, personnel_id: e.target.value }))}
                                required
                                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="">نام خود را انتخاب کنید...</option>
                                {personnel.map(p => (
                                    <option key={p.id} value={p.id}>
                                        {p.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-900 mb-2">
                                انتخاب پایگاه
                            </label>
                            <select 
                                value={formData.base_id}
                                onChange={(e) => setFormData(prev => ({ ...prev, base_id: e.target.value }))}
                                required
                                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="">پایگاه را انتخاب کنید...</option>
                                {bases.map(b => (
                                    <option key={b.id} value={b.id}>
                                        {b.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">رسم و ثبت امضا</h3>
                    
                    <div className="space-y-4">
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                            <canvas
                                ref={canvasRef}
                                width={400}
                                height={200}
                                className="border border-gray-300 rounded cursor-crosshair w-full max-w-md mx-auto block"
                                onMouseDown={startDrawing}
                                onMouseMove={draw}
                                onMouseUp={stopDrawing}
                                onMouseLeave={stopDrawing}
                                onTouchStart={startDrawing}
                                onTouchMove={draw}
                                onTouchEnd={stopDrawing}
                                style={{ touchAction: 'none' }}
                            />
                        </div>
                        
                        <div className="flex justify-center">
                            <button
                                type="button"
                                onClick={clearSignature}
                                className="bg-red-500 text-white font-semibold py-2 px-4 rounded-lg hover:bg-red-600 transition-colors"
                            >
                                پاک کردن امضا
                            </button>
                        </div>
                        
                        <p className="text-xs text-gray-600 text-center">
                            با ماوس یا لمس روی کادر بالا امضای خود را رسم کنید
                        </p>
                    </div>
                </div>

                <div className="flex justify-end space-x-4 space-x-reverse">
                    {savedBaseInfo && (
                        <button
                            type="button"
                            onClick={() => setIsEditing(false)}
                            className="text-gray-500 bg-white hover:bg-gray-100 rounded-lg border border-gray-200 text-sm font-medium px-5 py-2.5"
                        >
                            انصراف
                        </button>
                    )}
                    <button
                        type="submit"
                        disabled={loading}
                        className="text-white bg-blue-600 hover:bg-blue-700 font-medium rounded-lg text-sm px-5 py-2.5 disabled:bg-blue-300"
                    >
                        {loading ? 'در حال ذخیره...' : savedBaseInfo ? 'ویرایش و ذخیره' : 'ثبت و ذخیره'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default BaseInfoRegistrationPage;