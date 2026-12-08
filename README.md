# Görev ve Proje Yönetim Sistemi Projesi

## 1. Temel Sistem Özellikleri

- **Görev listeleme ve filtreleme:** `GET /tasks` ile görev listeleme ve `status` ve `priority` görevleri filtreleme
- **Çalışana göre listeleme:** `GET /tasks/assignee/:assignee` ile belirli bir çalışanla ilişkili görevleri bulma.
- **Arama:** `/tasks?search=keyword` ile görev açıklamaları veya başlıkları arasında arama yapma
- **Sıralama:** `/tasks?sort=createdAt` ile proje oluşturulma tarihine göre sıralama
- **Görev oluşturma:** `POST /tasks` ile yeni görev ekleme
- **Görev güncelleme:** `PUT /tasks/:id` ile mevcut bir görevi güncelleme
- **Görev silme:** `DELETE /tasks/:id` ile kimlik numarasıyla görevi kaldırma
- **Sayfalama:** `localhost:3000/tasks?page=1&limit=10` ile görevlerin sayfalara bölünmesi ve toplam sayfa bilgisinin verilmesi

## 2. Önemli API Uç Noktaları

| İşlem | Metot ve Yol | Açıklama |
|---|---|---|
| Listeleme | `GET /tasks` | Görevleri filtreleyebilir ve sayfalar halinde döndürebilir |
| Kimlikle sorgulama | `GET /tasks/:id` | Belirli bir görevi döndürür |
| Çalışana göre listeleme | `GET /tasks/assignee/:assignee` | Çalışana atanmış görevleri döndürür |
| Oluşturma | `POST /tasks` | Yeni görev oluşturur |
| Güncelleme | `PUT /tasks/:id` | Görevi günceller |
| Silme | `DELETE /tasks/:id` | Görevi siler |

## 3. Kurulum ve Çalıştırma

### 3.1. Gereksinimler

- Node.js sürüm 18 veya üzeri
- npm
- Git
- Postman, tarayıcı veya `curl`

Kurulumları kontrol etmek için:

```bash
node --version
npm --version
git --version
```

### 3.2. Projeyi İndirme

Projeyi GitHub'dan klonlayın:

```bash
git clone <REPO_URL>
cd proje
```
Veya proje klasörünü ZIP olarak indirip çıkarın.

### 3.3. Bağımlılıkları Kurma
Proje klasöründe şu komutu çalıştırın:

```bash
npm install
```

### 3.4. Sunucuyu Çalıştırma

```bash
node app.js
```

Sunucu varsayılan olarak http://localhost:3000 adresinde çalışır.

## 4. Ekran Görüntüleri

![GET tasks](GET_tasks.png)
![GET tasks by id](GET_tasks_by_id.png)
![POST tasks](POST_tasks.png)
![PUT tasks](PUT_tasks.png)
![DELETE tasks](DELETE_tasks.png)

