# Text Extractor

PDF 문서에서 순수 텍스트를 추출하는 클라이언트 사이드 도구입니다.

## 투명성

이 프로젝트는 어느 정도 바이브 코딩을 포함합니다.
또한 README.md도 이 투명성 부분 제외하고 ai agent로 요약하여 작성되었습니다.

나중에 따로 다시 리뷰할 예정입니다. 기능은 정상 작동함을 테스트 하였습니다.

사용한 agentic tool, llm
- codex (chatgpt 5.3 codex-xhigh)
- opencode (kimi-k2.5) 

ui 참고 : [chunk-translator](https://github.com/winterjung/chunk-translator)

## 개요

Text Extractor는 PDF 파일을 업로드하여 원하는 페이지 범위의 텍스트를 평문으로 변환합니다. 모든 처리는 브라우저 내에서 이루어지며, 파일은 서버로 전송되지 않습니다.


## 기능

- **PDF 텍스트 추출**: 페이지 범위 또는 목차 기반 추출
- **클리언트 사이드 처리**: 파일이 외부로 전송되지 않음
- **드래그 앤 드롭**: 직관적인 파일 업로드
- **목차 자동 인식**: PDF 내장 목차 구조 분석

## 사용법

1. `index.html`을 브라우저에서 엽니다
2. PDF 파일을 드래그하거나 클릭하여 업로드
3. 추출 범위를 페이지 단위 또는 목차로 선택
4. 추출 결과를 복사하여 사용

## 기술 스택

- 순수 JavaScript (ES6)
- PDF.js (Mozilla)
- Vanilla CSS

## 제한사항

- 현재 PDF 형식만 지원 (EPUB은 준비 중)
- 스캔된 이미지 PDF는 텍스트 추출 불가
- 클라이언트 메모리에 따라 대용량 파일 처리에 제한 있음


## 라이선스

MIT License
