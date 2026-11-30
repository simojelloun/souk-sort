// Assemble les images capturées en MP4 H.264 30 i/s, sans son.
// Usage : swift encode.swift <dossierImages> <sortie.mp4> <largeur> <hauteur> [dureeMax]
import AVFoundation
import CoreGraphics
import ImageIO
import Foundation

let args = CommandLine.arguments
let dir = URL(fileURLWithPath: args[1]), outURL = URL(fileURLWithPath: args[2])
let W = Int(args[3])!, H = Int(args[4])!
let maxDur = args.count > 5 ? Double(args[5])! : 20.0
let fps = 30.0

struct Frame: Decodable { let file: String; let t: Double }
let frames = try JSONDecoder().decode([Frame].self, from: Data(contentsOf: dir.appendingPathComponent("frames.json")))
let t0 = frames[0].t
let total = min(frames.last!.t - t0, maxDur)

try? FileManager.default.removeItem(at: outURL)
let writer = try AVAssetWriter(outputURL: outURL, fileType: .mp4)
let input = AVAssetWriterInput(mediaType: .video, outputSettings: [
  AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: W, AVVideoHeightKey: H,
  AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: 10_000_000, AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel],
])
input.expectsMediaDataInRealTime = false
let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [
  kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA, kCVPixelBufferWidthKey as String: W, kCVPixelBufferHeightKey as String: H,
])
writer.add(input)
writer.startWriting()
writer.startSession(atSourceTime: .zero)

var cache: (String, CGImage)? = nil
func image(_ f: Frame) -> CGImage {
  if let c = cache, c.0 == f.file { return c.1 }
  let src = CGImageSourceCreateWithURL(dir.appendingPathComponent(f.file) as CFURL, nil)!
  let img = CGImageSourceCreateImageAtIndex(src, 0, nil)!
  cache = (f.file, img); return img
}

let n = Int(total * fps)
var idx = 0
for k in 0..<n {
  let t = t0 + Double(k) / fps
  while idx + 1 < frames.count && frames[idx + 1].t <= t { idx += 1 }
  while !input.isReadyForMoreMediaData { usleep(2000) }
  var pb: CVPixelBuffer?
  CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &pb)
  CVPixelBufferLockBaseAddress(pb!, [])
  let ctx = CGContext(data: CVPixelBufferGetBaseAddress(pb!), width: W, height: H, bitsPerComponent: 8,
                      bytesPerRow: CVPixelBufferGetBytesPerRow(pb!), space: CGColorSpaceCreateDeviceRGB(),
                      bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue)!
  ctx.interpolationQuality = .high
  ctx.draw(image(frames[idx]), in: CGRect(x: 0, y: 0, width: W, height: H))
  CVPixelBufferUnlockBaseAddress(pb!, [])
  adaptor.append(pb!, withPresentationTime: CMTime(value: CMTimeValue(k), timescale: CMTimeScale(fps)))
}
input.markAsFinished()
let sem = DispatchSemaphore(value: 0)
writer.finishWriting { sem.signal() }
sem.wait()
print("OK \(outURL.lastPathComponent): \(n) images, \(String(format: "%.1f", total)) s, \(W)x\(H)")
