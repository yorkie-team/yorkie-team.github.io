#!/usr/bin/env bash

export $(grep -v '^#' .env | xargs)
version=$NEXT_PUBLIC_YORKIE_ANDROID_VERSION

# Clean up temp directory if it exists
if [ -d "temp" ]; then
    echo "Cleaning up existing temp directory..."
    rm -rf temp
fi

git clone https://github.com/yorkie-team/yorkie-android-sdk.git temp
cd temp
git fetch origin refs/tags/v$version
# Examples come from the release tag. YORKIE_ANDROID_EXAMPLES_REF can pin a
# later commit to ship example changes before the next release; once the tag
# contains that commit, the tag wins again, so a forgotten pin cannot hold
# the examples back.
ref="tags/v$version"
if [ -n "$YORKIE_ANDROID_EXAMPLES_REF" ]; then
    if git merge-base --is-ancestor "$YORKIE_ANDROID_EXAMPLES_REF" "tags/v$version"; then
        echo "v$version already contains $YORKIE_ANDROID_EXAMPLES_REF; using the tag."
    else
        ref="$YORKIE_ANDROID_EXAMPLES_REF"
    fi
fi
git checkout "$ref" || exit 1
echo "Checked out $ref."
cd ..

for f in temp/examples/* ; do
    if [ -d "$f" ]; then
        exampleName="android-$(basename "$f")"
        find "$f" -name thumbnail* -print0 | while read -d $'\0' thumbnailFile
        do
            outputThumbnailPath="public/assets/images/examples/"
            thumbnailFileExtension="${thumbnailFile##*.}"
            thumbnailFileName="$outputThumbnailPath$exampleName.$thumbnailFileExtension"
            mkdir -p "$outputThumbnailPath"
            cp -R "$thumbnailFile" "$thumbnailFileName"
            echo "[COPY Thumbnail] $thumbnailFileName"
        done

        find "$f" -name demo* -print0 | while read -d $'\0' demoFile
        do
            outputDemoPath="public/assets/videos/examples/"
            demoFileExtension="${demoFile##*.}"
            demoFileName="$outputDemoPath$exampleName.$demoFileExtension"
            mkdir -p "$outputDemoPath"
            cp -R "$demoFile" "$demoFileName"
            echo "[COPY Demo] $demoFileName"
        done
    fi
done

node --no-warnings=ExperimentalWarning --loader ts-node/esm scripts/fetch-android-examples.mts
