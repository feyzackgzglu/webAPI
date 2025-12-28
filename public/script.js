document.getElementById('contactForm').addEventListener('submit', async function (e) {
    e.preventDefault(); // Sayfanın yenilenmesini engelle

    const submitBtn = document.getElementById('submitBtn');
    const responseDiv = document.getElementById('responseMessage');

    // Form verilerini al
    const formData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        message: document.getElementById('message').value
    };

    // Butonu pasif yap
    submitBtn.disabled = true;
    submitBtn.textContent = 'Gönderiliyor...';

    try {
        // Web API'ye HTTP POST isteği gönder (Fetch API)
        const response = await fetch('/api/submit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });

        const result = await response.json();

        if (result.success) {
            // Başarılı yanıt
            responseDiv.textContent = result.message;
            responseDiv.classList.remove('hidden');
            responseDiv.style.backgroundColor = '#ECFDF5';
            responseDiv.style.color = '#10B981';
            responseDiv.style.borderColor = '#A7F3D0';

            // Formu temizle
            document.getElementById('contactForm').reset();
        } else {
            throw new Error('Bir hata oluştu.');
        }

    } catch (error) {
        console.error('Hata:', error);
        responseDiv.textContent = 'Web API ile iletişim kurulamadı.';
        responseDiv.classList.remove('hidden');
        responseDiv.style.backgroundColor = '#FEF2F2';
        responseDiv.style.color = '#EF4444';
        responseDiv.style.borderColor = '#FECACA';
    } finally {
        // Butonu eski haline getir
        submitBtn.disabled = false;
        submitBtn.textContent = 'Gönder';

        // 5 saniye sonra mesajı gizle
        setTimeout(() => {
            responseDiv.classList.add('hidden');
        }, 5000);

        // Listeyi güncelle
        loadMessages();
    }
});

// Mesajları yükle ve listele
async function loadMessages() {
    try {
        const response = await fetch('/api/submissions');
        const messages = await response.json();

        const listDiv = document.getElementById('messagesList');

        if (messages.length === 0) {
            listDiv.innerHTML = '<p style="text-align: center; color: #6B7280;">Henüz mesaj yok.</p>';
            return;
        }

        let html = '';
        messages.forEach(msg => {
            const date = new Date(msg.date).toLocaleString('tr-TR');
            html += `
                <div class="message-card">
                    <div class="message-header">
                        <strong>${msg.name}</strong>
                        <span class="message-date">${date}</span>
                    </div>
                    <div class="message-email">${msg.email}</div>
                    <div class="message-body">${msg.message}</div>
                </div>
            `;
        });

        listDiv.innerHTML = html;

    } catch (error) {
        console.error('Mesajlar yüklenemedi:', error);
    }
}

// Sayfa yüklendiğinde mesajları çek
loadMessages();
