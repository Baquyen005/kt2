document.addEventListener('DOMContentLoaded', function() {
    const productForm = document.getElementById('productForm');
    
    // --- Các ID cho thông báo lỗi Màu/Size/Ảnh ---
    const colorDimensionError = document.createElement('div');
    colorDimensionError.id = 'colorDimensionError';
    colorDimensionError.className = 'dimension-error';
    document.getElementById('colorSection').appendChild(colorDimensionError);

    const sizeDimensionError = document.createElement('div');
    sizeDimensionError.id = 'sizeDimensionError';
    sizeDimensionError.className = 'dimension-error';
    document.getElementById('sizeSection').appendChild(sizeDimensionError);

    // Lỗi Ảnh (Đã thêm vào HTML)
    const imageError = document.getElementById('imageError'); 

    // --- Hàm hiển thị thông báo (Toast) ---
    function showToast(message, type = 'success') {
        const toast = document.getElementById('customToast');
        const toastMessage = document.getElementById('toastMessage');

        toastMessage.textContent = message;
        
        toast.className = 'custom-toast'; 
        if (type === 'success') {
            toast.classList.add('toast-success');
        } else {
            toast.classList.add('toast-error');
        }

        toast.style.display = 'block';
        setTimeout(() => {
            toast.style.opacity = '1';
            toast.style.top = '20px';
        }, 10); 

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.top = '-50px';
            setTimeout(() => {
                toast.style.display = 'none';
            }, 500); 
        }, 3000);
    }

    // --- Logic kiểm tra các trường dữ liệu chung ---

    function validateField(inputId, errorId, validationFn, errorMessage) {
        const input = document.getElementById(inputId);
        const errorDiv = document.getElementById(errorId);
        
        const value = input.value.trim();
        
        input.classList.remove('is-invalid', 'is-valid');

        if (!validationFn(value)) {
            input.classList.add('is-invalid');
            errorDiv.textContent = errorMessage;
            return false;
        } else {
            input.classList.add('is-valid');
            errorDiv.textContent = '';
            return true;
        }
    }

    // Hàm kiểm tra logic (Giữ nguyên)
    const isNameValid = (value) => {
        if (value.length < 5 || value.length > 50) return false;
        return /^[a-zA-Z0-9\s\u00C0-\u1EF9]+$/i.test(value); 
    };
    const isDescriptionValid = (value) => value.length >= 6 && value.length <= 200;
    const isSKUValid = (value) => /^[a-zA-Z0-9]{3,6}$/.test(value);
    const isCategorySelected = (value) => value !== '';
    const isColorWordValid = (value) => {
        const commonColors = ['đỏ', 'xanh', 'vàng', 'trắng', 'đen', 'tím', 'cam', 'hồng', 'nâu', 'ghi', 'bạc', 'vàng kim', 'bordeaux', 'be', 'xanh lá', 'xanh dương'];
        const lowerCaseValue = value.toLowerCase();
        return commonColors.some(color => lowerCaseValue.includes(color));
    };

    // --- HÀM TIỆN ÍCH CHO GIÁ (Giữ nguyên) ---
    function cleanPriceString(priceString) {
        if (typeof priceString !== 'string') return NaN;
        const cleaned = priceString.replace(/\./g, '');
        return /^\d+$/.test(cleaned) ? parseInt(cleaned) : NaN;
    }
    function formatPriceNumber(number) {
        if (isNaN(number) || number === null) return '';
        return number.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    }
    function handlePriceInput(e) {
        let input = e.target;
        let value = input.value;
        let caretPos = input.selectionStart;

        let cleanValue = value.replace(/[^0-9]/g, '');
        let formattedValue = formatPriceNumber(cleanValue);

        input.value = formattedValue;
        
        let diff = formattedValue.length - value.length;
        let newCaretPos = caretPos + diff;
        
        if (newCaretPos >= 0 && newCaretPos <= formattedValue.length) {
            input.setSelectionRange(newCaretPos, newCaretPos);
        }
    }
    // KIỂM TRA GIÁ GỐC (Giữ nguyên)
    function validateOriginalPrice(triggerDiscountValidation = true) {
        const originalPriceInput = document.getElementById('originalPrice');
        const errorDiv = document.getElementById('originalPriceError');
        const value = originalPriceInput.value;
        const inputGroup = originalPriceInput.closest('.input-group');

        originalPriceInput.classList.remove('is-invalid', 'is-valid');
        inputGroup.classList.remove('input-group-error'); 
        
        const price = cleanPriceString(value);
        let isValid = true;
        let errorMessage = '';

        if (value.trim() === '') {
            isValid = false;
            errorMessage = 'Giá gốc không được để trống.';
        } else if (isNaN(price) || price <= 0) { 
            isValid = false;
            errorMessage = 'Giá gốc không hợp lệ. Vui lòng nhập số lớn hơn 0.';
        }

        if (!isValid) {
            originalPriceInput.classList.add('is-invalid');
            inputGroup.classList.add('input-group-error');
            errorDiv.textContent = errorMessage;
        } else {
            originalPriceInput.classList.add('is-valid');
            errorDiv.textContent = '';
        }
        
        if (triggerDiscountValidation) {
            validateDiscountPrice(false); 
        }
        return isValid;
    }
    // KIỂM TRA GIÁ KHUYẾN MÃI (Giữ nguyên)
    function validateDiscountPrice(triggerOriginalValidation = true) {
        const originalPriceInput = document.getElementById('originalPrice');
        const discountPriceInput = document.getElementById('discountPrice');
        const errorDiv = document.getElementById('discountPriceError');
        const inputGroup = discountPriceInput.closest('.input-group');

        discountPriceInput.classList.remove('is-invalid', 'is-valid');
        inputGroup.classList.remove('input-group-error'); 

        if (discountPriceInput.value.trim() === '') {
            errorDiv.textContent = '';
            return true;
        }

        if (triggerOriginalValidation) {
            validateOriginalPrice(false);
        }

        const originalPrice = cleanPriceString(originalPriceInput.value);
        const discountPrice = cleanPriceString(discountPriceInput.value);
        
        let isValid = true;
        let errorMessage = '';

        if (isNaN(discountPrice) || discountPrice < 0) {
             isValid = false;
             errorMessage = 'Giá khuyến mãi không hợp lệ. Vui lòng nhập số lớn hơn hoặc bằng 0.';
        } 
        else if (!isNaN(originalPrice) && originalPrice > 0 && discountPrice >= originalPrice) {
             isValid = false;
             errorMessage = 'Giá khuyến mãi phải nhỏ hơn giá gốc.';
        }

        if (!isValid) {
            discountPriceInput.classList.add('is-invalid');
            inputGroup.classList.add('input-group-error'); 
            errorDiv.textContent = errorMessage;
        } else {
            discountPriceInput.classList.add('is-valid');
            errorDiv.textContent = '';
        }
        return isValid;
    }
    // Gắn sự kiện kiểm tra và định dạng (Giữ nguyên)
    document.getElementById('productName').addEventListener('blur', () => {
        validateField('productName', 'productNameError', isNameValid, 
            'Tên sản phẩm phải từ 5 đến 50 ký tự, chỉ chứa chữ cái, số và khoảng trắng.');
    });
    document.getElementById('category').addEventListener('change', () => 
        validateField('category', 'categoryError', isCategorySelected, 'Vui lòng chọn danh mục.')
    );
    document.getElementById('productDescription').addEventListener('blur', () => 
        validateField('productDescription', 'descriptionError', isDescriptionValid, 'Mô tả sản phẩm phải từ 6 đến 200 ký tự.')
    );
    document.getElementById('productSKU').addEventListener('blur', () => 
        validateField('productSKU', 'skuError', isSKUValid, 'Mã sản phẩm phải từ 3 đến 6 ký tự, chỉ chứa A-Z, a-z, 0-9.')
    );
    document.getElementById('originalPrice').addEventListener('input', handlePriceInput);
    document.getElementById('discountPrice').addEventListener('input', handlePriceInput);
    document.getElementById('originalPrice').addEventListener('blur', () => validateOriginalPrice(true));
    document.getElementById('discountPrice').addEventListener('blur', () => validateDiscountPrice(true));


    // --- Logic thêm Size (Giữ nguyên) ---
    const sizeInput = document.getElementById('sizeInput');
    const addSizeBtn = document.getElementById('addSizeBtn');
    const sizeTableBody = document.getElementById('sizeTableBody');
    const sizeTable = document.getElementById('sizeTable');
    let sizeQuantityMap = {}; 

    function updateSizeTable() {
        let html = '';
        const sizeData = [];
        let isValid = true;
        
        for (const size in sizeQuantityMap) {
            const quantity = sizeQuantityMap[size];
            const quantityValid = !isNaN(parseInt(quantity)) && parseInt(quantity) >= 0 && String(quantity).indexOf('.') === -1; 
            
            if (!quantityValid) {
                isValid = false;
            }

            sizeData.push({ size, quantity: quantityValid ? parseInt(quantity) : 0 });
            html += `
                <tr>
                    <td>${size}</td>
                    <td><input type="number" class="form-control size-quantity-input ${!quantityValid ? 'is-invalid' : ''}" data-size="${size}" value="${quantity}" min="0"></td>
                    <td><button type="button" class="btn btn-danger btn-sm remove-size-row" data-size="${size}">Xóa</button></td>
                </tr>
            `;
        }
        
        sizeTableBody.innerHTML = html;
        sizeTable.style.display = sizeData.length > 0 ? 'table' : 'none';
        
        document.querySelectorAll('.size-quantity-input').forEach(input => {
            input.addEventListener('input', handleSizeQuantityChange);
        });
        document.querySelectorAll('.remove-size-row').forEach(button => {
            button.addEventListener('click', handleRemoveSize);
        });
        
        return { sizeData, isValid, count: sizeData.length };
    }

    function handleAddSize() {
        const sizeName = sizeInput.value.trim().toUpperCase(); 
        if (!sizeName) return;

        if (!(sizeName in sizeQuantityMap)) {
            if (!/^[A-Z0-9\s-]+$/.test(sizeName)) {
                showToast('Size không hợp lệ. Vui lòng chỉ nhập chữ cái, số, gạch ngang hoặc khoảng trắng.', 'error');
                return;
            }

            sizeQuantityMap[sizeName] = 0; 
            updateSizeTable(); 
            sizeInput.value = '';
            validateDimensionsPresence(); 
        } else {
            showToast('Size đã tồn tại.', 'error');
        }
    }

    function handleSizeQuantityChange(e) {
        const size = e.target.getAttribute('data-size');
        sizeQuantityMap[size] = e.target.value;
        
        const quantity = parseInt(e.target.value);
        const quantityValid = !isNaN(quantity) && quantity >= 0 && String(e.target.value).indexOf('.') === -1;
        
        if (quantityValid) {
            e.target.classList.remove('is-invalid');
        } else {
            e.target.classList.add('is-invalid'); 
        }
    }

    function handleRemoveSize(e) {
        const size = e.target.getAttribute('data-size');
        delete sizeQuantityMap[size];
        updateSizeTable();
        validateDimensionsPresence(); 
    }

    addSizeBtn.addEventListener('click', handleAddSize);
    sizeInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleAddSize();
        }
    });
    updateSizeTable(); 

    // --- Logic thêm Màu (ĐÃ CẬP NHẬT) ---
    const colorInput = document.getElementById('colorInput');
    const addColorBtn = document.getElementById('addColorBtn');
    const colorTableBody = document.getElementById('colorTableBody');
    const colorTable = document.getElementById('colorTable');
    let colorQuantityMap = {}; 

    function updateColorTable() {
        let html = '';
        const colorData = [];
        let isValid = true;
        
        for (const color in colorQuantityMap) {
            const quantity = colorQuantityMap[color];
            const quantityValid = !isNaN(parseInt(quantity)) && parseInt(quantity) >= 0 && String(quantity).indexOf('.') === -1;
            
            if (!quantityValid) {
                isValid = false;
            }

            colorData.push({ color, quantity: quantityValid ? parseInt(quantity) : 0 });
            html += `
                <tr>
                    <td>${color}</td>
                    <td><input type="number" class="form-control color-quantity-input ${!quantityValid ? 'is-invalid' : ''}" data-color="${color}" value="${quantity}" min="0"></td>
                    <td><button type="button" class="btn btn-danger btn-sm remove-color-row" data-color="${color}">Xóa</button></td>
                </tr>
            `;
        }
        
        colorTableBody.innerHTML = html;
        colorTable.style.display = colorData.length > 0 ? 'table' : 'none';
        
        document.querySelectorAll('.color-quantity-input').forEach(input => {
            input.addEventListener('input', handleColorQuantityChange);
        });
        document.querySelectorAll('.remove-color-row').forEach(button => {
            button.addEventListener('click', handleRemoveColor);
        });
        
        return { colorData, isValid, count: colorData.length };
    }

    function handleAddColor() {
        const colorName = colorInput.value.trim();
        colorInput.classList.remove('is-invalid'); // Xóa trạng thái lỗi cũ

        if (!colorName) return;

        // 1. Kiểm tra tính hợp lệ của tên màu
        if (!isColorWordValid(colorName)) {
            const message = 'Tên màu không hợp lệ. Vui lòng dùng từ ngữ chỉ màu sắc (ví dụ: Đỏ, Xanh Dương).';
            showToast('Thêm màu thất bại. ' + message, 'error');
            colorInput.classList.add('is-invalid'); // Báo đỏ thanh nhập liệu
            return;
        }

        // 2. Kiểm tra màu đã tồn tại
        // Kiểm tra cả trường hợp nhập chữ hoa/thường
        const lowerCaseColorMap = {};
        for (const key in colorQuantityMap) {
            lowerCaseColorMap[key.toLowerCase()] = true;
        }

        if (colorName.toLowerCase() in lowerCaseColorMap) {
            const message = `Màu "${colorName}" đã tồn tại.`;
            showToast('Thêm màu thất bại. ' + message, 'error');
            colorInput.classList.add('is-invalid'); // Báo đỏ thanh nhập liệu
            return;
        }

        // Nếu hợp lệ
        colorQuantityMap[colorName] = 0; 
        updateColorTable(); 
        colorInput.value = '';
        validateDimensionsPresence(); // Kiểm tra sau khi thêm
        colorInput.classList.remove('is-invalid');
    }

    function handleColorQuantityChange(e) {
        const color = e.target.getAttribute('data-color');
        colorQuantityMap[color] = e.target.value;
        
        const quantity = parseInt(e.target.value);
        const quantityValid = !isNaN(quantity) && quantity >= 0 && String(e.target.value).indexOf('.') === -1;

        if (quantityValid) {
            e.target.classList.remove('is-invalid');
        } else {
            e.target.classList.add('is-invalid'); 
        }
    }

    function handleRemoveColor(e) {
        const color = e.target.getAttribute('data-color');
        delete colorQuantityMap[color];
        updateColorTable();
        validateDimensionsPresence(); 
    }

    addColorBtn.addEventListener('click', handleAddColor);
    colorInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleAddColor();
        }
    });
    updateColorTable(); 

    // --- LOGIC KIỂM TRA BẮT BUỘC MÀU HOẶC SIZE ---
    function validateDimensionsPresence() {
        const sizeCount = Object.keys(sizeQuantityMap).length;
        const colorCount = Object.keys(colorQuantityMap).length;
        
        const isDimensionPresent = sizeCount > 0 || colorCount > 0;
        
        colorDimensionError.textContent = '';
        sizeDimensionError.textContent = '';

        if (!isDimensionPresent) {
             const message = '❌ BẮT BUỘC: Sản phẩm phải có ít nhất một Màu HOẶC một Size được thêm.';
             colorDimensionError.textContent = message;
             sizeDimensionError.textContent = message;
        }
        
        return isDimensionPresent;
    }

    // --- LOGIC KIỂM TRA BẮT BUỘC ẢNH SẢN PHẨM ---
    function validateMainImage() {
        const mainImageInput = document.getElementById('mainImageInput');
        const mainImagePlaceholder = document.getElementById('mainImagePlaceholder');
        const isImageAdded = mainImageInput.files.length > 0;
        
        imageError.textContent = '';
        mainImagePlaceholder.classList.remove('is-invalid-placeholder');
        
        if (!isImageAdded) {
            imageError.textContent = '❌ BẮT BUỘC: Vui lòng thêm Ảnh chính cho sản phẩm.';
            mainImagePlaceholder.classList.add('is-invalid-placeholder'); 
        }

        return isImageAdded;
    }

    // --- LOGIC THÊM ẢNH ---
    
    const imageMap = {
        'mainImagePlaceholder': 'mainImageInput',
        'subImagePlaceholder1': 'subImageInput1',
        'subImagePlaceholder2': 'subImageInput2',
        'subImagePlaceholder3': 'subImageInput3'
    };

    function handleImageChange(e) {
        const file = e.target.files[0];
        const placeholderId = e.target.id.replace('Input', 'Placeholder');
        const placeholder = document.getElementById(placeholderId);
        
        if (file) {
            const reader = new FileReader();
            reader.onload = function(event) {
                placeholder.innerHTML = `<img src="${event.target.result}" alt="Preview">`;
            }
            reader.readAsDataURL(file);
        } else {
             placeholder.innerHTML = `<span class="plus-icon">+</span><small>Thêm ảnh</small>`;
        }
        
        if (e.target.id === 'mainImageInput') {
             validateMainImage(); 
        }
    }

    Object.keys(imageMap).forEach(placeholderId => {
        const placeholder = document.getElementById(placeholderId);
        const inputId = imageMap[placeholderId];
        const input = document.getElementById(inputId);

        placeholder.addEventListener('click', () => {
            input.click();
        });

        input.addEventListener('change', handleImageChange);
    });


    // --- Logic Xử lý Form Tổng thể ---

    productForm.addEventListener('submit', function(e) {
        e.preventDefault();

        // 1. Chạy validation của các trường input
        let formValidationResults = [];

        formValidationResults.push(validateField('productName', 'productNameError', isNameValid, 'Tên sản phẩm phải từ 5 đến 50 ký tự, chỉ chứa chữ cái, số và khoảng trắng.'));
        formValidationResults.push(validateField('category', 'categoryError', isCategorySelected, 'Vui lòng chọn danh mục.'));
        formValidationResults.push(validateField('productDescription', 'descriptionError', isDescriptionValid, 'Mô tả sản phẩm phải từ 6 đến 200 ký tự.'));
        formValidationResults.push(validateField('productSKU', 'skuError', isSKUValid, 'Mã sản phẩm phải từ 3 đến 6 ký tự, chỉ chứa A-Z, a-z, 0-9.'));
        
        formValidationResults.push(validateOriginalPrice(false));
        formValidationResults.push(validateDiscountPrice(false)); 
        
        // 2. Kiểm tra Ảnh Bắt Buộc
        formValidationResults.push(validateMainImage());
        
        // 3. Kiểm tra Size/Số lượng (Kiểm tra tính hợp lệ của giá trị số lượng)
        const sizeValidation = updateSizeTable();
        formValidationResults.push(sizeValidation.isValid);
        
        // 4. Kiểm tra Màu/Số lượng (Kiểm tra tính hợp lệ của giá trị số lượng)
        const colorValidation = updateColorTable();
        formValidationResults.push(colorValidation.isValid);

        // 5. Kiểm tra Bắt buộc Màu hoặc Size
        const isDimensionPresent = validateDimensionsPresence();
        formValidationResults.push(isDimensionPresent);


        // 6. Tổng kết
        const isFormValid = formValidationResults.every(res => res === true);

        // Kiểm tra thêm trường hợp đang có lỗi trên input thêm màu
        const isColorInputInvalid = colorInput.classList.contains('is-invalid');
        if (isColorInputInvalid) {
            formValidationResults.push(false);
        }

        if (isFormValid && !isColorInputInvalid) {
            showToast('Thêm sản phẩm thành công!', 'success');
        } else {
            showToast('Thêm sản phẩm thất bại. Vui lòng kiểm tra lại các trường báo lỗi.', 'error');
            
            // Tìm và cuộn đến lỗi đầu tiên
            const firstInvalid = document.querySelector('.is-invalid, .input-group-error input, .input-group-error, .dimension-error:not(:empty), .is-invalid-placeholder');
            if (firstInvalid) {
                firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
    });
});