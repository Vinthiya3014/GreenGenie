from bing_image_downloader import downloader

devices = ["Fan", "Air Conditioner", "Laptop", "Television", "Refrigerator", "LED Light"]

for device in devices:
    downloader.download(device, limit=15,  output_dir='device_images', adult_filter_off=True, force_replace=False, timeout=60)
