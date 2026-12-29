const getReadableVersion = jest.fn(() => "1.0.0")
const getBuildNumber = jest.fn(() => "1234")
const getInstallerPackageNameSync = jest.fn(() => "com.android.vending")
const getTotalMemorySync = jest.fn(() => 8 * 1024 ** 3)
const isLowRamDevice = jest.fn(() => false)

export {
  getReadableVersion,
  getBuildNumber,
  getInstallerPackageNameSync,
  getTotalMemorySync,
  isLowRamDevice,
}

export default {
  getReadableVersion,
  getBuildNumber,
  getInstallerPackageNameSync,
  getTotalMemorySync,
  isLowRamDevice,
}
