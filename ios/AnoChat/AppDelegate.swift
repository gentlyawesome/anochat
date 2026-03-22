import UIKit
import React
import React_RCTAppDelegate
import ReactAppDependencyProvider
import FirebaseCore

@main
class AppDelegate: UIResponder, UIApplicationDelegate {
  var window: UIWindow?

  var reactNativeDelegate: ReactNativeDelegate?
  var reactNativeFactory: RCTReactNativeFactory?

  func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
  ) -> Bool {
    // Initialize Firebase before React Native with custom database URL
    if let filePath = Bundle.main.path(forResource: "GoogleService-Info", ofType: "plist"),
       let plist = NSDictionary(contentsOfFile: filePath),
       let googleAppID = plist["GOOGLE_APP_ID"] as? String,
       let gcmSenderID = plist["GCM_SENDER_ID"] as? String {
      
      let options = FirebaseOptions(googleAppID: googleAppID, gcmSenderID: gcmSenderID)
      
      if let apiKey = plist["API_KEY"] as? String {
        options.apiKey = apiKey
      }
      if let projectID = plist["PROJECT_ID"] as? String {
        options.projectID = projectID
      }
      if let storageBucket = plist["STORAGE_BUCKET"] as? String {
        options.storageBucket = storageBucket
      }
      if let bundleID = plist["BUNDLE_ID"] as? String {
        options.bundleID = bundleID
      }
      
      // CRITICAL: Set the database URL for Asia-Southeast region
      if let databaseURL = plist["DATABASE_URL"] as? String {
        options.databaseURL = databaseURL
        print("🔥 Database URL configured: \(databaseURL)")
      } else {
        print("⚠️ WARNING: DATABASE_URL not found in plist!")
      }
      
      FirebaseApp.configure(options: options)
      
      print("🔥 Firebase initialized successfully")
    } else {
      // Fallback to default configuration
      FirebaseApp.configure()
      print("⚠️ Firebase configured with default settings")
    }
    
    let delegate = ReactNativeDelegate()
    let factory = RCTReactNativeFactory(delegate: delegate)
    delegate.dependencyProvider = RCTAppDependencyProvider()

    reactNativeDelegate = delegate
    reactNativeFactory = factory

    window = UIWindow(frame: UIScreen.main.bounds)

    factory.startReactNative(
      withModuleName: "AnoChat",
      in: window,
      launchOptions: launchOptions
    )

    return true
  }
}

class ReactNativeDelegate: RCTDefaultReactNativeFactoryDelegate {
  override func sourceURL(for bridge: RCTBridge) -> URL? {
    self.bundleURL()
  }

  override func bundleURL() -> URL? {
#if DEBUG
    RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: "index")
#else
    Bundle.main.url(forResource: "main", withExtension: "jsbundle")
#endif
  }
}
