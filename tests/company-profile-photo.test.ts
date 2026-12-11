import { describe, expect, it, vi } from "vitest";
import { companyProfilePhotoMaxBytes } from "@/data/company/company-profile-photo-contracts";
import { createCompanyProfilePhotoApi } from "@/data/company/company-profile-photo-api";
import { createHttpCompanyRepository } from "@/data/company/http-repository";
import { createMockCompanyRepository } from "@/data/company/mock-repository";
import { memoryStorage } from "@/data/mock/store";
import { createHttpClient } from "@/data/shared/http";
import { access, mockRuntime, ok, testNow } from "./helpers";

const pngHeader = [137, 80, 78, 71, 13, 10, 26, 10];
const readUrl = "https://storage.example.test/read?synthetic=read";
const uploadUrl = "https://storage.example.test/write?synthetic=write";
const baseUrl = "https://api.example.test";
const base = baseUrl + "/api/v1/companies/7001";
const id = "3476a739-25a0-49e4-a3bb-b6d7f8a3f0ca";
const bare = {
  companyId: 7001, companyName: "합성 회사", businessNumber: "0000000000", representativeName: null,
  verificationStatus: "VERIFIED", address: null, telephoneNumber: null, establishedYear: null, primaryIndustries: [],
};
const file = (size = 64, type = "image/png", header = pngHeader) => {
  const bytes = new Uint8Array(size);
  bytes.set(header.slice(0, size));
  return new File([bytes], "synthetic-file.png", { type });
};

async function uploadTicket(photo: File, upload: Record<string, unknown> = {}) {
  const checksum = new Uint8Array(await crypto.subtle.digest("SHA-256", await photo.arrayBuffer()));
  return { uploadId: id, upload: {
    method: "PUT", url: uploadUrl, expiresAt: new Date(testNow + 600_000).toISOString(),
    headers: { "Content-Type": photo.type, "x-amz-checksum-sha256": btoa(String.fromCharCode(...checksum)), "x-amz-server-side-encryption": "AES256" },
    ...upload,
  } };
}
const transferOk = () => new Response(null, { status: 200 });
const storageImage = (photo = file()) => new Response(photo, { headers: { "Content-Type": photo.type } });
const saved = (url: string | null = readUrl) => ok({ ...bare, profilePhotoUrl: url });
const unavailable = () => new Response(JSON.stringify({ isSuccess: false, code: "COMPANY_DOCUMENT_STORAGE_UNAVAILABLE" }), { status: 503 });

function setup() {
  const fetcher = vi.fn<typeof fetch>();
  const http = createHttpClient(baseUrl, fetcher);
  return { fetcher, repo: createCompanyProfilePhotoApi(http, () => testNow), composed: createHttpCompanyRepository(http) };
}

describe("회사 사진 / HTTP 계약", () => {
  it.each([file(companyProfilePhotoMaxBytes), file(48, "image/jpeg", [255, 216, 255])])("게시된 경계 파일을 세 단계로 전송하고 교체 결과의 사진을 읽는다", async photo => {
    const { repo, fetcher } = setup();
    const ticket = await uploadTicket(photo);
    fetcher.mockResolvedValueOnce(ok(ticket)).mockResolvedValueOnce(transferOk()).mockResolvedValueOnce(saved()).mockResolvedValueOnce(storageImage(photo));
    const result = await repo.replaceCompanyProfilePhoto(access, 7001, photo);
    expect(result).toMatchObject({ status: "saved", image: { size: photo.size, type: photo.type } });
    expect(fetcher.mock.calls.map(([url, options]) => [url, options?.method ?? "GET"])).toEqual([
      [base + "/profile-photo/upload-sessions", "POST"], [uploadUrl, "PUT"], [base + "/profile-photo", "PUT"], [readUrl, "GET"],
    ]);
    expect(JSON.parse(String(fetcher.mock.calls[0][1]?.body))).toEqual({ contentType: photo.type, sizeBytes: photo.size,
      sha256: Buffer.from(await crypto.subtle.digest("SHA-256", await photo.arrayBuffer())).toString("hex") });
    expect(fetcher.mock.calls[1][1]).toMatchObject({ body: photo, credentials: "omit", referrerPolicy: "no-referrer", redirect: "error" });
    expect(Object.fromEntries(new Headers(fetcher.mock.calls[1][1]?.headers))).toEqual({
      "content-type": photo.type, "x-amz-checksum-sha256": ticket.upload.headers["x-amz-checksum-sha256"], "x-amz-server-side-encryption": "AES256",
    });
    expect(JSON.parse(String(fetcher.mock.calls[2][1]?.body))).toEqual({ uploadId: id });
    expect(fetcher.mock.calls[3][1]).toMatchObject({ credentials: "omit", referrerPolicy: "no-referrer", redirect: "error" });
    expect(String(result)).not.toContain(readUrl);
  });

  it.each([
    [file(0), 422], [file(companyProfilePhotoMaxBytes + 1), 413], [file(64, "image/gif"), 415],
    [file(64, "image/jpeg"), 415], [file(64, "image/png", [1, 2, 3]), 415],
  ] as const)("지원하지 않는 파일은 주소 발급 전에 거부한다", async (photo, status) => {
    const { repo, fetcher } = setup();
    await expect(repo.replaceCompanyProfilePhoto(access, 7001, photo)).rejects.toMatchObject({ status });
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("브라우저가 사진 본문을 디코딩하지 못하면 주소를 발급받지 않는다", async () => {
    const { repo, fetcher } = setup();
    const decode = vi.fn().mockRejectedValue(new Error("incomplete image data"));
    vi.stubGlobal("createImageBitmap", decode);
    try {
      await expect(repo.replaceCompanyProfilePhoto(access, 7001, file(8))).rejects.toMatchObject({ status: 415 });
      expect(decode).toHaveBeenCalledOnce();
      expect(fetcher).not.toHaveBeenCalled();
    } finally { vi.unstubAllGlobals(); }
  });

  it.each([
    [{ method: "POST" }, "COMPANY_PHOTO_TICKET_INVALID"],
    [{ expiresAt: new Date(testNow).toISOString() }, "COMPANY_PHOTO_TRANSFER_EXPIRED"],
    [{ url: "javascript:alert(0)" }, "COMPANY_PHOTO_TICKET_INVALID"],
    [{ url: "http://localhost:9890/write" }, "COMPANY_PHOTO_TICKET_INVALID"],
    [{ headers: { Cookie: "synthetic", "Content-Type": "image/png" } }, "COMPANY_PHOTO_TICKET_INVALID"],
  ] as const)("손상·만료 티켓은 저장소와 교체 요청으로 넘기지 않는다", async (override, code) => {
    const { repo, fetcher } = setup();
    const photo = file();
    fetcher.mockResolvedValueOnce(ok(await uploadTicket(photo, override)));
    await expect(repo.replaceCompanyProfilePhoto(access, 7001, photo)).rejects.toMatchObject({ code });
    expect(fetcher).toHaveBeenCalledOnce();
  });

  it("스토리지 403은 세션 만료가 아니며 교체 요청을 보내지 않는다", async () => {
    const { repo, fetcher } = setup();
    const photo = file();
    fetcher.mockResolvedValueOnce(ok(await uploadTicket(photo))).mockResolvedValueOnce(new Response(null, { status: 403 }));
    await expect(repo.replaceCompanyProfilePhoto(access, 7001, photo)).rejects.toMatchObject({ status: 0, code: "COMPANY_PHOTO_TRANSFER_FAILED" });
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it.each(["ticket", "confirm"] as const)("%s의 최종 401로 서버 쓰기를 자동 재실행하지 않는다", async stage => {
    const { repo, fetcher } = setup();
    const photo = file();
    if (stage === "confirm") fetcher.mockResolvedValueOnce(ok(await uploadTicket(photo))).mockResolvedValueOnce(transferOk());
    fetcher.mockResolvedValueOnce(ok(null, 401));
    const refresh = vi.fn(access.refresh);
    await expect(repo.replaceCompanyProfilePhoto({ ...access, refresh }, 7001, photo)).rejects.toMatchObject({ status: 401 });
    expect(refresh).not.toHaveBeenCalled();
    expect(fetcher).toHaveBeenCalledTimes(stage === "ticket" ? 1 : 3);
  });

  it.each(["network", "invalid-profile", "missing-photo", "wrong-company"] as const)("확정 결과 %s는 재전송이나 성공 판단을 하지 않는다", async outcome => {
    const { repo, fetcher } = setup();
    const photo = file();
    fetcher.mockResolvedValueOnce(ok(await uploadTicket(photo))).mockResolvedValueOnce(transferOk());
    if (outcome === "network") fetcher.mockRejectedValueOnce(new Error("synthetic transport"));
    else fetcher.mockResolvedValueOnce(ok(outcome === "wrong-company" ? { ...bare, companyId: 7002, profilePhotoUrl: readUrl } : outcome === "missing-photo" ? bare : {}));
    await expect(repo.replaceCompanyProfilePhoto(access, 7001, photo)).rejects.toMatchObject({ code: "COMPANY_PHOTO_CONFIRMATION_UNKNOWN" });
    expect(fetcher).toHaveBeenCalledTimes(3);
  });

  it("확정 503의 재시도는 같은 계정·회사에서만 동일 uploadId 교체를 한 번 요청한다", async () => {
    const { repo, fetcher } = setup();
    const photo = file();
    fetcher.mockResolvedValueOnce(ok(await uploadTicket(photo))).mockResolvedValueOnce(transferOk()).mockResolvedValueOnce(unavailable());
    const retry = await repo.replaceCompanyProfilePhoto(access, 7001, photo);
    expect(retry).toEqual({ status: "retry-confirmation", confirmation: { kind: "company-profile-photo-confirmation" } });
    if (retry.status !== "retry-confirmation") throw new Error("missing retry");
    await expect(repo.confirmCompanyProfilePhoto({ ...access, getAccountKey: () => "2" }, 7001, retry.confirmation)).rejects.toMatchObject({ code: "COMPANY_PHOTO_CONFIRMATION_UNKNOWN" });
    await expect(repo.confirmCompanyProfilePhoto(access, 7002, retry.confirmation)).rejects.toMatchObject({ code: "COMPANY_PHOTO_CONFIRMATION_UNKNOWN" });
    expect(fetcher).toHaveBeenCalledTimes(3);
    fetcher.mockResolvedValueOnce(saved(null));
    expect(await repo.confirmCompanyProfilePhoto(access, 7001, retry.confirmation)).toEqual({ status: "saved", image: null });
    expect(fetcher.mock.calls[3][0]).toBe(base + "/profile-photo");
    expect(fetcher.mock.calls[3][1]?.body).toBe(JSON.stringify({ uploadId: id }));
    await expect(repo.confirmCompanyProfilePhoto(access, 7001, retry.confirmation)).rejects.toMatchObject({ code: "COMPANY_PHOTO_CONFIRMATION_UNKNOWN" });
    expect(fetcher).toHaveBeenCalledTimes(4);
  });

  it("확정 후 이미지 GET 실패는 확인된 저장을 취소하거나 저장을 반복하지 않는다", async () => {
    const { repo, fetcher } = setup();
    const photo = file();
    fetcher.mockResolvedValueOnce(ok(await uploadTicket(photo))).mockResolvedValueOnce(transferOk()).mockResolvedValueOnce(saved())
      .mockResolvedValueOnce(new Response(null, { status: 403 }));
    expect(await repo.replaceCompanyProfilePhoto(access, 7001, photo)).toEqual({ status: "saved", image: null });
    fetcher.mockResolvedValueOnce(saved()).mockResolvedValueOnce(storageImage());
    expect(await repo.getCompanyProfilePhoto(access, 7001)).toMatchObject({ type: "image/png" });
    expect(fetcher.mock.calls.map(([url]) => url)).toEqual([base + "/profile-photo/upload-sessions", uploadUrl, base + "/profile-photo", readUrl, base, readUrl]);
  });

  it("파일 전송 도중 계정이 바뀌면 교체를 전송하지 않는다", async () => {
    const { repo, fetcher } = setup();
    const photo = file();
    let account = "1";
    fetcher.mockResolvedValueOnce(ok(await uploadTicket(photo))).mockImplementationOnce(async () => {
      account = "2";
      return transferOk();
    });
    await expect(repo.replaceCompanyProfilePhoto({ ...access, getAccountKey: () => account }, 7001, photo)).rejects.toMatchObject({ code: "ACCOUNT_CHANGED" });
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it.each([bare, { ...bare, profilePhotoUrl: null }])("회사 조회의 레거시 필드와 명시적 사진 부재에는 저장소를 호출하지 않는다", async data => {
    const { composed, fetcher } = setup();
    fetcher.mockResolvedValueOnce(ok(data));
    expect(await composed.getCompanyProfilePhoto(access, 7001)).toBeNull();
    expect(fetcher).toHaveBeenCalledOnce();
  });

  it.each([
    [{ ...bare, companyId: 7002, profilePhotoUrl: readUrl }, false],
    [{ ...bare, profilePhotoUrl: "https://u:p@storage.example.test/img" }, false],
    [{ ...bare, profilePhotoUrl: readUrl }, true],
  ] as const)("다른 회사·위험한 주소·이미지 외 MIME을 사진으로 보지 않는다", async (data, get) => {
    const { repo, fetcher } = setup();
    fetcher.mockResolvedValueOnce(ok(data));
    if (get) fetcher.mockResolvedValueOnce(new Response("html", { headers: { "Content-Type": "text/html" } }));
    await expect(repo.getCompanyProfilePhoto(access, 7001)).rejects.toMatchObject({ code: "COMPANY_PHOTO_READ_FAILED" });
    expect(fetcher).toHaveBeenCalledTimes(get ? 2 : 1);
  });
});

describe("회사 사진 / mock", () => {
  it("가상 사진 여부만 복원하고 계정·문서·토큰을 분리한다", async () => {
    const storage = memoryStorage();
    const runtime = { ...mockRuntime(storage, { company: "connected" }), authSource: "api" as const };
    const repo = createMockCompanyRepository(runtime);
    const getAccessToken = vi.fn(access.getAccessToken);
    const scoped = { ...access, getAccessToken };
    const documentMarker = runtime.store.key("1", "document-target");
    storage.setItem(documentMarker, "unchanged");
    expect(await repo.getCompanyProfilePhoto(scoped, 7001)).toBeNull();
    const result = await repo.replaceCompanyProfilePhoto(scoped, 7001, file());
    expect(result).toMatchObject({ status: "saved", image: { type: "image/png" } });
    expect(storage.getItem(runtime.store.key("1", "company-profile-photo:7001"))).toBe("true");
    expect(storage.getItem(documentMarker)).toBe("unchanged");
    const restored = createMockCompanyRepository(runtime);
    expect(await restored.getCompanyProfilePhoto(scoped, 7001)).toBeInstanceOf(Blob);
    expect(await restored.getCompanyProfilePhoto({ ...scoped, getAccountKey: () => "2" }, 7001)).toBeNull();
    await expect(restored.getCompanyProfilePhoto(scoped, 7002)).rejects.toMatchObject({ status: 403 });
    expect(getAccessToken).not.toHaveBeenCalled();
  });

  it("열람 전용 소속은 기존 상태를 쓸 수 없다", async () => {
    const repo = createMockCompanyRepository(mockRuntime(memoryStorage(), { company: "team-viewer" }));
    expect(await repo.getCompanyProfilePhoto(access, 7001)).toBeNull();
    await expect(repo.replaceCompanyProfilePhoto(access, 7001, file())).rejects.toMatchObject({ status: 403 });
    expect(await repo.getCompanyProfilePhoto(access, 7001)).toBeNull();
  });
});
