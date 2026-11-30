function getVendorById(vendorId) {
  return getVendors().find(function (vendor) {
    return String(vendor.id) === String(vendorId);
  }) || null;
}