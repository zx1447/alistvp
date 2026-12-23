# 알리스트 클라우드

AList 클라우드 드라이브를 컨테이너로 실행합니다.

## 실행

```bash
docker run -d --name alist-cloud -p 5244:5244 ghcr.io/zx1447/alistvp:latest
```

브라우저에서 `http://localhost:5244` 을 여세요. 최초 관리자 비밀번호는 컨테이너 로그에 표시됩니다.

## PaaS 배포

이미지 `ghcr.io/zx1447/alistvp:latest`, 포트 `5244` 로 배포하면 됩니다. 데이터는 `/tmp/alist-data` 에 저장됩니다.
